<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { isDark } from '~/composables/dark';
import { useGameStore } from '~/stores/game';

import { createGlobe } from '~/models/globe';

const gameStore = useGameStore();
const globeContainer = ref<HTMLDivElement | null>(null);

const globe = createGlobe();
onMounted(() => globe.mount(globeContainer.value!));
onUnmounted(() => globe.unmount());

const { currentCountry } = storeToRefs(gameStore);
watch(currentCountry, () => globe.selectCountryCode(currentCountry.value.code));

watch(isDark, () => globe.setDarkMode(isDark.value), { immediate: true });
</script>

<template>
  <div ref="globeContainer" />
</template>
