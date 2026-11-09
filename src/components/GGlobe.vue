<script setup lang="ts">
import { useResizeObserver } from '@vueuse/core';
import { storeToRefs } from 'pinia';
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { accuracyTone, celebrationTier, COUNT_UP_DURATION } from '~/lib/accuracy';
import { getAccuracyRatio, getScore } from '~/lib/score';
import { isWebGLSupported } from '~/lib/webgl-support';
import { createGlobe, WebGLUnavailableError } from '~/models/globe';
import { useGameStore } from '~/stores/game';

const props = defineProps<{
  focus: HTMLElement | null;
  flagAnchor: HTMLElement | null;
}>();

const game = useGameStore();
const { currentCountry, revealedGuess, state } = storeToRefs(game);

const container = ref<HTMLDivElement | null>(null);

function tryCreateGlobe() {
  if (!isWebGLSupported())
    return null;
  try {
    return createGlobe();
  }
  catch (error) {
    if (error instanceof WebGLUnavailableError)
      return null;
    throw error;
  }
}

const globe = tryCreateGlobe();

function syncFocus() {
  if (!globe || !container.value)
    return;
  if (!props.focus) {
    globe.setFocus(null);
    return;
  }
  const root = container.value.getBoundingClientRect();
  const focus = props.focus.getBoundingClientRect();
  globe.setFocus({ x: focus.left - root.left, y: focus.top - root.top, width: focus.width, height: focus.height });
}

useResizeObserver(() => props.focus, syncFocus);
useResizeObserver(container, syncFocus);
watch(() => props.focus, syncFocus);

onMounted(() => {
  if (!globe || !container.value)
    return;
  globe.mount(container.value);
  syncFocus();
});
onUnmounted(() => globe?.unmount());

const { history, spotlightCode, worldMap } = storeToRefs(game);

watch(worldMap, (map) => {
  if (map)
    globe?.setMap(map);
}, { immediate: true });

function syncMode() {
  if (!globe)
    return;
  if (state.value === 'not_started') {
    globe.setMode('demo');
  }
  else if (state.value === 'finished') {
    globe.showSummary(history.value.map(({ countryCode, guess }) => ({
      code: countryCode,
      tone: accuracyTone(getAccuracyRatio({ guess, population: game.countries[countryCode].population })),
    })));
  }
  else {
    globe.selectCountryCode(currentCountry.value?.code ?? null);
  }
}

watch(state, syncMode, { immediate: true });
watch(currentCountry, () => {
  if (state.value === 'playing')
    globe?.selectCountryCode(currentCountry.value?.code ?? null);
});
watch(spotlightCode, code => globe?.focusCountry(code));
globe?.setCountryTapHandler((code) => {
  spotlightCode.value = code;
});

watch(revealedGuess, (guess) => {
  if (guess === null || !currentCountry.value)
    return;
  const answer = { guess, population: currentCountry.value.population };
  const tier = celebrationTier(getScore(answer));
  globe?.revealCountry({
    tone: accuracyTone(getAccuracyRatio(answer)),
    pulseAfterMs: tier === 'burst' || tier === 'bullseye' ? COUNT_UP_DURATION[tier] : null,
  });
});

watch([currentCountry, () => props.flagAnchor], () => {
  const anchor = props.flagAnchor;
  const country = currentCountry.value;
  globe?.setFlag(anchor && country ? { src: `/${country.flag}`, anchor } : null);
}, { immediate: true });
</script>

<template>
  <div ref="container">
    <div v-if="!globe" class="globe-fallback" aria-hidden="true" />
  </div>
</template>

<style scoped>
.globe-fallback {
  position: absolute;
  left: 50%;
  top: 8vh;
  width: min(80vmin, 640px);
  aspect-ratio: 1;
  translate: -50% 0;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #5a2fae, var(--color-bg-muted) 55%, var(--color-bg) 100%);
  box-shadow: 0 0 60px 8px color-mix(in srgb, var(--color-primary) 35%, transparent);
}
</style>
