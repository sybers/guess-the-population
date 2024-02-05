<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { useRafFn, useEventListener } from '@vueuse/core';
import { useGameStore } from '~/stores/game';
import anime from 'animejs';
import { storeToRefs } from 'pinia';
import * as THREE from 'three';
import ThreeGlobe from 'three-globe';
import countriesJSON from '../../export/countries.json';

const DEFAULT_COUNTRY_COLOR = 'rgba(82, 120, 255, 0.2)';
const SELECTED_COUNTRY_COLOR = 'rgba(255, 0, 0, 1)';

const gameStore = useGameStore();
const globeContainer = ref<HTMLDivElement | null>(null);

// Setup renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 3));

const camera = new THREE.PerspectiveCamera(65, 800 / 500, 0.1, 1000);
camera.position.z = 200;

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
  .polygonsData(Object.entries(countriesJSON).map(([code, { geo }]) => ({ ...geo, properties: { code } })))
  .globeImageUrl('//unpkg.com/three-globe/example/img/earth-dark.jpg')
  .polygonCapColor(() => DEFAULT_COUNTRY_COLOR)
  .polygonSideColor(() => 'rgba(240, 143, 53, 0.3)')
  .polygonStrokeColor(() => '#fff');

scene.add(Globe);

rotateEarth({ lat: 46.23, lon: 2.20 });

function rotateEarth({ lat, lon }: { lat: number; lon: number }) {
  anime({
    easing: 'easeInOutQuad',
    targets: Globe.rotation,
    x: THREE.MathUtils.degToRad(lat),
    y: THREE.MathUtils.degToRad(-lon),
    z: 0,
  });
}

useRafFn(() => {
  renderer.render(scene, camera);
});

useEventListener(window, 'resize', onResize, { passive: true });

onMounted(() => {
  if (!globeContainer.value)
    return;

  globeContainer.value.appendChild(renderer.domElement);

  onResize();
});

const { currentCountry } = storeToRefs(gameStore);
watch(currentCountry, (newValue, oldValue) => {
  const countriesColor = {
    selected: DEFAULT_COUNTRY_COLOR,
    previouslySelected: SELECTED_COUNTRY_COLOR,
  };

  anime({
    targets: countriesColor,
    selected: SELECTED_COUNTRY_COLOR,
    previouslySelected: DEFAULT_COUNTRY_COLOR,
    easing: 'easeInOutQuad',
    duration: 1000,
    update: () => {
      Globe.polygonCapColor((feature: any) => {
        if (feature.properties.code === newValue.code)
          return countriesColor.selected;

        if (feature.properties.code === oldValue?.code)
          return countriesColor.previouslySelected;

        return DEFAULT_COUNTRY_COLOR;
      });
    },
  });

  rotateEarth({ lat: newValue.coordinates.lat, lon: newValue.coordinates.lon });
});
</script>

<template>
  <div ref="globeContainer" />
</template>
