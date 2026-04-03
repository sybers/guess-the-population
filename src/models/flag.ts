import * as THREE from 'three';
import { textureLoader } from './loader';

const aoMapURL = new URL('../assets/flag_ao.jpg', import.meta.url).toString();
const normalMapURL = new URL('../assets/flag_normal.png', import.meta.url).toString();

const aoMapTexture = textureLoader.load(aoMapURL);
aoMapTexture.generateMipmaps = false;

const normalMapTexture = textureLoader.load(normalMapURL);
normalMapTexture.wrapS = THREE.RepeatWrapping;
normalMapTexture.wrapT = THREE.RepeatWrapping;

export function createFlag() {
  let rootElement: HTMLElement | null = null;

  const timer = new THREE.Timer();

  // Setup renderer
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 3));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Setup camera
  const camera = new THREE.PerspectiveCamera(65, 800 / 500, 0.1, 1000);
  camera.position.z = 2.9;

  // Setup scene
  const scene = new THREE.Scene();
  const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.5);
  scene.add(ambientLight);

  const pointLight = new THREE.PointLight(0xFFFFFF, 12);
  pointLight.castShadow = true;
  pointLight.position.set(-1, 1, 2);
  scene.add(pointLight);

  const pointLight2 = new THREE.PointLight(0xFFFFFF, 4);
  pointLight2.castShadow = true;
  pointLight2.position.set(2, -1, 1.5);
  scene.add(pointLight2);

  const geometry = new THREE.PlaneGeometry(5, 3, 50, 30);
  const material = new THREE.MeshStandardMaterial({
    map: new THREE.Texture(),
    aoMap: aoMapTexture,
    normalMap: normalMapTexture,
    normalScale: new THREE.Vector2(0.5, 0.5),
  });

  const flag = new THREE.Mesh(geometry, material);
  flag.castShadow = true;
  flag.receiveShadow = true;
  flag.rotation.set(-0.1, 0, 0);

  scene.add(flag);

  let rafHandle: number | null = null;
  function tick(timestamp?: number) {
    rafHandle = requestAnimationFrame(tick);

    timer.update(timestamp);
    const t = timer.getElapsed();

    const positionAttribute = flag.geometry.getAttribute('position');
    const vertex = new THREE.Vector3();

    for (let vertexIndex = 0; vertexIndex < positionAttribute.count; vertexIndex++) {
      vertex.fromBufferAttribute(positionAttribute, vertexIndex);

      const waveX1 = 0.05 * Math.sin(vertex.x * 2 + t * 3);
      const waveX2 = 0.015 * Math.sin(vertex.x * 3 + t * 2);
      const waveY1 = 0.025 * Math.sin(vertex.y * 2 + t * 0.5);

      vertex.z = waveX1 + waveX2 + waveY1;

      positionAttribute.setZ(vertexIndex, vertex.z);
    }
    positionAttribute.needsUpdate = true;
    flag.geometry.computeVertexNormals();

    renderer.render(scene, camera);
  }
  tick();

  function onResize() {
    if (rootElement === null)
      return;

    const { clientWidth, clientHeight } = rootElement;
    renderer.setSize(clientWidth, clientHeight);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
  }

  function mount(element: HTMLElement) {
    rootElement = element;

    onResize();
    window.addEventListener('resize', onResize, { passive: true });

    timer.connect(document);

    rootElement.appendChild(renderer.domElement);
  }

  function unmount() {
    if (rafHandle !== null)
      cancelAnimationFrame(rafHandle);

    timer.dispose();

    window.removeEventListener('resize', onResize);
  }

  function setFlagUrl(src: string) {
    flag.material.map = textureLoader.load(src);
  }

  return {
    mount,
    unmount,
    setFlagUrl,
  };
}
