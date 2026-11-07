import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const FinishShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uVignette: { value: 0.32 },
    uGrain: { value: 0.035 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform vec2 uResolution;
    uniform float uVignette;
    uniform float uGrain;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec4 color = texture2D(tDiffuse, vUv);

      vec2 centered = (vUv - 0.5) * vec2(uResolution.x / uResolution.y, 1.0);
      float vignette = smoothstep(0.45, 1.1, length(centered));
      color.rgb *= 1.0 - vignette * uVignette;

      float grain = hash(floor(vUv * uResolution) + fract(uTime) * 61.0) - 0.5;
      color.rgb += grain * uGrain;

      gl_FragColor = color;
    }
  `,
};

/**
 * Bloom, then tone mapping, then vignette and grain. Neutral tone mapping rather than ACES:
 * it leaves colors below its highlight knee untouched, so the brand purples and the flags
 * keep their exact hues while highlights roll off softly.
 */
export function createPostProcessing({ renderer, scene, camera, bloom }: {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.Camera;
  bloom: boolean;
}) {
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;

  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);

  composer.addPass(new RenderPass(scene, camera));

  const bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.3, 0.45, 1.05);
  bloomPass.enabled = bloom;
  composer.addPass(bloomPass);

  composer.addPass(new OutputPass());

  const finishPass = new ShaderPass(FinishShader);
  composer.addPass(finishPass);

  function setSize(width: number, height: number, pixelRatio: number) {
    composer.setPixelRatio(pixelRatio);
    composer.setSize(width, height);
    finishPass.uniforms.uResolution.value.set(width * pixelRatio, height * pixelRatio);
  }

  function render(elapsedSeconds: number) {
    finishPass.uniforms.uTime.value = elapsedSeconds;
    composer.render();
  }

  function disableBloom() {
    bloomPass.enabled = false;
  }

  function dispose() {
    composer.dispose();
    target.dispose();
  }

  return { setSize, render, disableBloom, dispose };
}
