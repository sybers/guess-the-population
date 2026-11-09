import * as THREE from 'three';
import { FLAG_ASPECT, FLAG_TILT_DEG, MAST_RATIO } from '~/lib/flag-placement';
import { textureLoader } from './loader';

const aoMapURL = new URL('../assets/flag_ao.jpg', import.meta.url).toString();
const normalMapURL = new URL('../assets/flag_normal.png', import.meta.url).toString();

const CLOTH_HEIGHT = 1;
const CLOTH_WIDTH = CLOTH_HEIGHT * FLAG_ASPECT;
const MAST_LENGTH = CLOTH_HEIGHT * MAST_RATIO;
const MAST_RADIUS = 0.028;
const FINIAL_RADIUS = 0.055;
const CLOTH_TOP_INSET = 0.06;

const WAVE_VERTEX_HEADER = /* glsl */ `
uniform float uTime;

// Displacement grows from zero at the hoist, so the cloth stays attached to the mast.
float flagWave(vec2 p, float hoistDistance) {
  float slack = hoistDistance;
  return slack * (
    0.16 * sin(p.x * 3.2 - uTime * 4.0)
    + 0.05 * sin(p.x * 6.3 + p.y * 2.1 - uTime * 2.7)
    + 0.03 * sin(p.y * 3.0 + uTime * 0.6)
  );
}
`;

const WAVE_NORMAL = /* glsl */ `
float hoist = uv.x;
float eps = 0.01;
float dzdx = (flagWave(position.xy + vec2(eps, 0.0), hoist + eps / ${CLOTH_WIDTH.toFixed(4)}) - flagWave(position.xy - vec2(eps, 0.0), hoist - eps / ${CLOTH_WIDTH.toFixed(4)})) / (2.0 * eps);
float dzdy = (flagWave(position.xy + vec2(0.0, eps), hoist) - flagWave(position.xy - vec2(0.0, eps), hoist)) / (2.0 * eps);
vec3 objectNormal = normalize(vec3(-dzdx, -dzdy, 1.0));
#ifdef USE_TANGENT
  vec3 objectTangent = vec3(tangent.xyz);
#endif
`;

const WAVE_POSITION = /* glsl */ `
vec3 transformed = vec3(position);
transformed.z += flagWave(position.xy, uv.x);
#ifdef USE_ALPHAHASH
  vPosition = vec3(position);
#endif
`;

function createClothMaterial() {
  const aoMap = textureLoader.load(aoMapURL);
  aoMap.generateMipmaps = false;

  const normalMap = textureLoader.load(normalMapURL);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;

  const uniforms = { uTime: { value: 0 } };

  // The scene lights are tuned for the dark globe; at full albedo a white flag lands far
  // above 1.0 and bloom haloes it. This keeps the brightest cloth just under the bloom threshold.
  const material = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0.62, 0.62, 0.62),
    aoMap,
    normalMap,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughness: 0.75,
    side: THREE.DoubleSide,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${WAVE_VERTEX_HEADER}`)
      .replace('#include <beginnormal_vertex>', WAVE_NORMAL)
      .replace('#include <begin_vertex>', WAVE_POSITION);
  };

  return { material, uniforms };
}

export function createFlagRig() {
  const rig = new THREE.Group();
  rig.visible = false;

  const tilt = new THREE.Group();
  tilt.rotation.set(0, -0.32, THREE.MathUtils.degToRad(-FLAG_TILT_DEG));
  rig.add(tilt);

  const mastMaterial = new THREE.MeshStandardMaterial({ color: '#efeaf8', metalness: 0.55, roughness: 0.3 });
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(MAST_RADIUS, MAST_RADIUS * 1.15, MAST_LENGTH, 16), mastMaterial);
  mast.position.y = MAST_LENGTH / 2;
  tilt.add(mast);

  const finialMaterial = new THREE.MeshStandardMaterial({ color: '#fffc4e', metalness: 0.7, roughness: 0.25 });
  const finial = new THREE.Mesh(new THREE.SphereGeometry(FINIAL_RADIUS, 20, 12), finialMaterial);
  finial.position.y = MAST_LENGTH + FINIAL_RADIUS * 0.6;
  tilt.add(finial);

  const clothGeometry = new THREE.PlaneGeometry(CLOTH_WIDTH, CLOTH_HEIGHT, 60, 36);
  clothGeometry.translate(CLOTH_WIDTH / 2, -CLOTH_HEIGHT / 2, 0);
  const { material: clothMaterial, uniforms } = createClothMaterial();
  const cloth = new THREE.Mesh(clothGeometry, clothMaterial);
  cloth.position.set(MAST_RADIUS, MAST_LENGTH - CLOTH_TOP_INSET, 0);
  tilt.add(cloth);

  let requestedSrc: string | null = null;
  let shownSrc: string | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;

  // A texture whose image has not arrived renders black, so the cloth stays hidden until then.
  function loadFlag(src: string, attempt = 0) {
    textureLoader.load(
      src,
      (texture) => {
        if (src !== requestedSrc) {
          texture.dispose();
          return;
        }
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;
        clothMaterial.map?.dispose();
        clothMaterial.map = texture;
        clothMaterial.needsUpdate = true;
        shownSrc = src;
        cloth.visible = true;
      },
      undefined,
      () => {
        if (src !== requestedSrc)
          return;
        retryTimer = setTimeout(loadFlag, Math.min(1000 * 2 ** attempt, 8000), src, attempt + 1);
      },
    );
  }

  function setFlagUrl(src: string | null) {
    rig.visible = src !== null;
    if (src === requestedSrc)
      return;
    requestedSrc = src;
    clearTimeout(retryTimer);
    cloth.visible = src !== null && src === shownSrc;
    if (src !== null && src !== shownSrc)
      loadFlag(src);
  }

  /**
   * Places the rig so that its mast foot lands on a screen point, at a size where the cloth
   * spans `clothHeightPx` CSS pixels. Coordinates are in the camera's local space.
   */
  function place({ foot, pixelSize, clothHeightPx }: { foot: THREE.Vector3; pixelSize: number; clothHeightPx: number }) {
    rig.position.copy(foot);
    rig.scale.setScalar(clothHeightPx * pixelSize / CLOTH_HEIGHT);
  }

  function update(elapsedSeconds: number) {
    uniforms.uTime.value = elapsedSeconds;
  }

  function dispose() {
    requestedSrc = null;
    clearTimeout(retryTimer);
    clothGeometry.dispose();
    clothMaterial.map?.dispose();
    clothMaterial.dispose();
    mast.geometry.dispose();
    mastMaterial.dispose();
    finial.geometry.dispose();
    finialMaterial.dispose();
  }

  return { object: rig, setFlagUrl, place, update, dispose };
}
