<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useGameStore } from '~/stores/game';

import { createGlobe } from '~/models/globe';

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
