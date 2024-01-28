<script setup lang="ts">
import anime from 'animejs';
import { storeToRefs } from 'pinia';
import * as THREE from 'three';
import ThreeGlobe from 'three-globe';

const CAMERA_ALTITUDE = 0.8;

const gameStore = useGameStore();
const globeContainer = ref<HTMLDivElement | null>(null);

// Setup renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 3));

const camera = new THREE.PerspectiveCamera(65, 800 / 500, 0.1, 1000);

const onResize = () => {
  if (!globeContainer.value)
    return;

  const { clientWidth, clientHeight } = globeContainer.value;
  renderer.setSize(clientWidth, clientHeight);
  camera.aspect = clientWidth / clientHeight;
  camera.updateProjectionMatrix();
};

// Setup scene
const scene = new THREE.Scene();
scene.add(new THREE.AmbientLight(0xCCCCCC, 1));
scene.add(new THREE.DirectionalLight(0xFFFFFF, 0.6));

const Globe = new ThreeGlobe({ animateIn: true })
  .globeImageUrl('//unpkg.com/three-globe/example/img/earth-dark.jpg')
  .polygonCapColor(() => 'rgba(82, 120, 255, 0.2)')
  .polygonSideColor(() => 'rgba(240, 143, 53, 0.3)')
  .polygonStrokeColor(() => '#fff');

function pointOfView({ latitude, longitude }: { latitude: number; longitude: number }) {
  if (!Globe)
    return;

  const { x, y, z } = Globe.getCoords(latitude, longitude, CAMERA_ALTITUDE);
  anime({
    targets: camera.position,
    x,
    y,
    z,
    update: () => {
      camera.lookAt(Globe.position);
    },
    complete: () => {
      camera.lookAt(Globe.position);
    },
    easing: 'easeInOutQuad',
  });
}

useRafFn(() => {
  // Globe.rotation.y -= 0.002;
  renderer.render(scene, camera);
});

fetch('/countries.geojson').then(res => res.json()).then((countries) => {
  Globe.polygonsData(countries.features.filter((d: any) => d.properties.ISO_A2 !== 'AQ'));

  pointOfView({ latitude: 45.75, longitude: 4.85 });

  scene.add(Globe);
});

useEventListener(window, 'resize', onResize, { passive: true });

onMounted(() => {
  if (!globeContainer.value)
    return;

  pointOfView({ latitude: 0, longitude: 0 });

  globeContainer.value.appendChild(renderer.domElement);

  onResize();
});

const { currentCountry } = storeToRefs(gameStore);
watch(currentCountry, (currentCountry) => {
  pointOfView({ latitude: currentCountry.coordinates.lat, longitude: currentCountry.coordinates.lon });
});
</script>

<template>
  <div ref="globeContainer" />
</template>
