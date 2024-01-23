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

const aoMapURL = new URL('../../export/flag_ao.jpg', import.meta.url).toString();
const normalMapURL = new URL('../../export/flag_normal.png', import.meta.url).toString();

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(65, 800 / 500, 0.1, 1000);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 3));

camera.position.z = 2.9;

const loader = new THREE.TextureLoader();
const aoMapTexture = loader.load(aoMapURL);
aoMapTexture.generateMipmaps = false;

const normalMapTexture = loader.load(normalMapURL);
normalMapTexture.wrapS = THREE.RepeatWrapping;
normalMapTexture.wrapT = THREE.RepeatWrapping;

function createFlag(loader: THREE.TextureLoader) {
  const group = new THREE.Group();

  const geometry = new THREE.PlaneGeometry(5, 3, 50, 30);
  const material = new THREE.MeshStandardMaterial({
    map: loader.load(props.src),
    aoMap: aoMapTexture,
    normalMap: normalMapTexture,
    normalScale: new THREE.Vector2(0.5, 0.5),
  });

  const flag = new THREE.Mesh(geometry, material);
  group.add(flag);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.2, 12, 12, false), new THREE.MeshStandardMaterial({ color: 0x888888 }));
  pole.position.x = -2.6;
  pole.rotation.x = -0.1;
  group.add(pole);

  scene.add(group);

  return flag;
}

const flag = createFlag(loader);
flag.rotation.set(-0.1, 0, 0);

scene.add(flag);

const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.5);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xFFFFFF, 1);
pointLight.position.x = -1.5;
pointLight.position.y = 0.5;
pointLight.position.z = 4;
scene.add(pointLight);

const clock = new THREE.Clock();

const animate = () => {
  let cancelHandle: number;
  const tick = () => {
    cancelHandle = requestAnimationFrame(tick);

    const t = clock.getElapsedTime();

    const positionAttribute = flag.geometry.getAttribute('position');
    const vertex = new THREE.Vector3();

    for (let vertexIndex = 0; vertexIndex < positionAttribute.count; vertexIndex++) {
      vertex.fromBufferAttribute(positionAttribute, vertexIndex);

      const waveX1 = 0.15 * Math.sin(vertex.x * 2 + t * 3);
      const waveX2 = 0.1 * Math.sin(vertex.x * 3 + t * 2);
      const waveY1 = 0.05 * Math.sin(vertex.y * 2 + t * 0.5);
      const mult = (vertex.x + 2.5) / 5;

      vertex.z = (waveX1 + waveX2 + waveY1) * mult;

      positionAttribute.setZ(vertexIndex, vertex.z);
    }
    positionAttribute.needsUpdate = true;
    flag.geometry.computeVertexNormals();

    renderer.render(scene, camera);
  };

  tick();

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
