<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { createGlobe } from '~/models/globe';

import { useGameStore } from '~/stores/game';

const gameStore = useGameStore();
const globeContainer = ref<HTMLDivElement | null>(null);

const globe = createGlobe();
onMounted(() => globe.mount({ element: globeContainer.value! }));
onUnmounted(() => globe.unmount());

const { currentCountry } = storeToRefs(gameStore);
watch(currentCountry, () => globe.selectCountryCode(currentCountry.value.code));
</script>

<template>
  <div ref="globeContainer" />
</template>
