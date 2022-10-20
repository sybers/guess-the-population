<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { useEventListener } from '@vueuse/core';
import * as THREE from 'three';

const props = defineProps({
  src: {
    type: String,
    required: true,
  },
});

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, 800 / 600, 0.1, 1000);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

camera.position.z = 3;

const loader = new THREE.TextureLoader();

function createFlag(loader: THREE.TextureLoader) {
  const geometry = new THREE.PlaneGeometry(5, 3, 50, 30);
  const material = new THREE.MeshBasicMaterial({
    map: loader.load(props.src),
  });

  const flag = new THREE.Mesh(geometry, material);
  flag.castShadow = true;
  flag.receiveShadow = true;

  return flag;
}

const flag = createFlag(loader);
flag.rotation.set(-0.1, 0, 0);

scene.add(flag);

const clock = new THREE.Clock();

const animate = () => {
  let cancelHandle: number;
  const animationFunction = () => {
    cancelHandle = requestAnimationFrame(animationFunction);

    const t = clock.getElapsedTime();

    const positionAttribute = flag.geometry.getAttribute('position');
    const vertex = new THREE.Vector3();

    for (let vertexIndex = 0; vertexIndex < positionAttribute.count; vertexIndex++) {
      vertex.fromBufferAttribute(positionAttribute, vertexIndex);

      const waveX1 = 0.25 * Math.sin(vertex.x * 2 + t * 3);
      const waveX2 = 0.125 * Math.sin(vertex.x * 3 + t * 2);
      const waveY1 = 0.05 * Math.sin(vertex.y * 2 + t * 0.5);
      const mult = (vertex.x + 2.5) / 5;

      vertex.z = (waveX1 + waveX2 + waveY1) * mult;

      positionAttribute.setZ(vertexIndex, vertex.z);
    }
    positionAttribute.needsUpdate = true;

    renderer.render(scene, camera);
  };

  animationFunction();

  return () => cancelAnimationFrame(cancelHandle);
};
const stopAnimation = animate();

const flagContainer = ref<HTMLDivElement | null>(null);

watch(() => props.src, () => {
  flag.material.map = loader.load(props.src);
});

const onResize = () => {
  if (!flagContainer.value)
    return;
  const { clientWidth, clientHeight } = flagContainer.value;
  renderer.setSize(clientWidth, clientHeight);
  camera.aspect = clientWidth / clientHeight;
  camera.updateProjectionMatrix();
};
useEventListener(window, 'resize', onResize, { passive: true });

onMounted(() => {
  if (!flagContainer.value)
    return;

  flagContainer.value.appendChild(renderer.domElement);

  onResize();
});

onUnmounted(() => stopAnimation());
</script>

<template>
  <div ref="flagContainer" class="g-flag" @resize="onResize" />
</template>

<style lang="scss">
.g-flag {
  & > canvas {
    width: 100%;
    height: 250px;
  }
}
</style>
