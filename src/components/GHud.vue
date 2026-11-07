<script setup lang="ts">
import type { AccuracyTone } from '~/lib/accuracy';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { ACCURACY_TONE_COLOR_VAR, accuracyTone, celebrationTier, COUNT_UP_DURATION } from '~/lib/accuracy';
import { getAccuracyRatio, getScore } from '~/lib/score';
import { useGameStore } from '~/stores/game';

const game = useGameStore();
const scoreFormatter = new Intl.NumberFormat('en');

function toneOf(countryCode: string, guess: number): AccuracyTone {
  return accuracyTone(getAccuracyRatio({ guess, population: game.countries[countryCode].population }));
}

const currentRoundScore = computed(() => game.revealedGuess === null
  ? null
  : getScore({ guess: game.revealedGuess, population: game.currentCountry.population }));

const segments = computed(() => Array.from({ length: game.numberOfRounds }, (_, index) => {
  const played = game.history[index];
  if (played)
    return { state: 'played' as const, color: `var(${ACCURACY_TONE_COLOR_VAR[toneOf(played.countryCode, played.guess)]})` };
  if (index === game.history.length) {
    return game.revealedGuess === null
      ? { state: 'current' as const, color: 'var(--color-text-heading)' }
      : { state: 'played' as const, color: `var(${ACCURACY_TONE_COLOR_VAR[toneOf(game.currentCountry.code, game.revealedGuess)]})` };
  }
  return { state: 'upcoming' as const, color: 'var(--color-bg-muted)' };
}));

const roundNumber = computed(() => Math.min(game.history.length + 1, game.numberOfRounds));
const targetTotal = computed(() => game.totalScore + (currentRoundScore.value ?? 0));

const displayedTotal = ref(targetTotal.value);
let delayTimer: ReturnType<typeof setTimeout> | undefined;
let frame = 0;

function tweenTotal(to: number) {
  const from = displayedTotal.value;
  const startedAt = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - startedAt) / 500);
    displayedTotal.value = Math.round(from + (to - from) * (1 - (1 - t) ** 3));
    if (t < 1)
      frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}

watch(targetTotal, (to) => {
  clearTimeout(delayTimer);
  cancelAnimationFrame(frame);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (to <= displayedTotal.value || reducedMotion) {
    displayedTotal.value = to;
    return;
  }
  // Credit the points as the round's counter lands, so they read as moving into the total.
  const countUp = currentRoundScore.value === null ? 0 : COUNT_UP_DURATION[celebrationTier(currentRoundScore.value)];
  delayTimer = setTimeout(tweenTotal, countUp, to);
});

onBeforeUnmount(() => {
  clearTimeout(delayTimer);
  cancelAnimationFrame(frame);
});
</script>

<template>
  <div class="hud pointer-events-none flex items-center justify-between gap-6 px-4 pb-6 pt-3 md:px-8">
    <div class="flex items-center gap-3">
      <p class="text-lead text-text-heading g-display">
        {{ roundNumber }}<span class="text-text-body">/{{ game.numberOfRounds }}</span>
      </p>
      <ol class="flex gap-1" :aria-label="`Round ${roundNumber} of ${game.numberOfRounds}`">
        <li
          v-for="(segment, index) in segments"
          :key="index"
          class="segment h-2 w-3 md:w-4"
          :class="`segment--${segment.state}`"
          :style="{ background: segment.color }"
        />
      </ol>
    </div>
    <p class="text-lead text-primary g-display" aria-live="polite">
      {{ scoreFormatter.format(displayedTotal) }}
      <span class="sr-only">points</span>
    </p>
  </div>
</template>

<style scoped>
.hud {
  background: linear-gradient(to bottom, color-mix(in srgb, var(--color-bg) 85%, transparent), transparent);
}

.segment {
  transform: skewX(-12deg);
  transition: background 300ms ease-out;
}

.segment--current {
  animation: current 1.4s ease-in-out infinite;
}

@keyframes current {
  50% {
    opacity: 0.35;
  }
}

@media (prefers-reduced-motion: reduce) {
  .segment--current {
    animation: none;
  }
}
</style>
