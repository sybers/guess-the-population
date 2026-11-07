import * as THREE from 'three';

const vertexShader = /* glsl */ `
varying vec3 vViewNormal;
varying vec3 vViewPosition;

void main() {
  vViewNormal = normalize(normalMatrix * normal);
  vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
  vViewPosition = viewPosition.xyz;
  gl_Position = projectionMatrix * viewPosition;
}
`;

const fragmentShader = /* glsl */ `
uniform vec3 uColor;
uniform float uCoefficient;
uniform float uPower;

varying vec3 vViewNormal;
varying vec3 vViewPosition;

void main() {
  vec3 cameraToFragment = normalize(vViewPosition);
  float facing = dot(normalize(vViewNormal), cameraToFragment);
  float intensity = pow(clamp(uCoefficient + facing, 0.0, 1.0), uPower);
  gl_FragColor = vec4(uColor, intensity);
}
`;

/**
 * A back-faced glow shell around the globe. It is not parented to the rotating globe: a halo
 * is rotation-invariant, and spinning a tessellated shell makes its facets shimmer at the limb.
 */
export function createAtmosphere({ radius, altitude, color }: { radius: number; altitude: number; color: string }) {
  const geometry = new THREE.SphereGeometry(radius * (1 + altitude), 128, 64);
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uCoefficient: { value: 0.1 },
      uPower: { value: 3.5 },
    },
    vertexShader,
    fragmentShader,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(geometry, material);

  function dispose() {
    geometry.dispose();
    material.dispose();
  }

  return { object: mesh, dispose };
}
