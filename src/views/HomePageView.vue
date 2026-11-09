<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core';
import { computed, ref, useId } from 'vue';
import { AVAILABLE_YEARS } from '~/assets/years';
import GButton from '~/components/GButton.vue';
import GLogo from '~/components/GLogo.vue';
import GSegmentedControl from '~/components/GSegmentedControl.vue';
import GYearWheel from '~/components/GYearWheel.vue';
import { getBestScore } from '~/lib/best-scores';
import { isPastYear } from '~/lib/year-tense';
import { useGameStore } from '~/stores/game';

const game = useGameStore();

const roundOptions = [5, 10, 15].map(rounds => ({ value: rounds, label: String(rounds) }));
const rounds = ref(10);
const bestScore = computed(() => getBestScore({ year: game.year, rounds: rounds.value }));
const scoreFormatter = new Intl.NumberFormat('en');

const year = computed({
  get: () => game.year,
  set: (next: number) => game.selectYear(next),
});
const isChoosingYear = ref(false);
const wheelId = useId();
onKeyStroke('Escape', () => {
  isChoosingYear.value = false;
});

const startGame = () => game.start({ settings: { rounds: rounds.value } });
</script>

<template>
  <div class="flex flex-col">
    <GLogo class="w-full" />
    <p class="mt-6 text-lead text-text-body">
      In {{ game.year }}, how many people {{ isPastYear(game.year) ? 'lived' : 'live' }} in each country?
    </p>

    <div class="mt-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <GSegmentedControl v-model="rounds" label="Rounds" :options="roundOptions" />
      <div class="flex items-center gap-4">
        <span class="text-caption text-text-body font-bold tracking-wider uppercase" aria-hidden="true">Year</span>
        <button
          type="button"
          class="g-year-pill flex items-center gap-2 bg-shadow px-4 py-3 text-copy text-text-heading font-bold"
          :class="{ 'is-open': isChoosingYear }"
          :aria-expanded="isChoosingYear"
          :aria-controls="wheelId"
          :aria-label="`Year: ${game.year}. Choose another year`"
          @click="isChoosingYear = !isChoosingYear"
        >
          <span class="g-display">{{ game.year }}</span>
          <span class="i-carbon-chevron-down g-year-chevron h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>

    <div v-if="isChoosingYear" :id="wheelId" class="mt-4 flex items-center gap-3">
      <GYearWheel v-model="year" :years="AVAILABLE_YEARS" class="min-w-0 flex-1" />
      <GButton variant="link" size="small" @click="isChoosingYear = false">
        Done
      </GButton>
    </div>

    <p class="mt-4 text-caption text-text-body">
      Best
      <span class="inline-block min-w-[6.5ch] text-left text-copy g-display" :class="{ 'text-primary': bestScore !== null }">
        {{ bestScore !== null ? scoreFormatter.format(bestScore) : 'None' }}
      </span>
    </p>

    <GButton class="mt-6 w-full" :disabled="game.isLoading" @click="startGame">
      Let's play
    </GButton>
  </div>
</template>

<style scoped>
.g-year-pill {
  cursor: pointer;
}

.g-year-pill:focus-visible {
  outline: 2px solid var(--color-text-heading);
  outline-offset: 2px;
}

.g-year-chevron {
  transition: rotate 150ms ease-out;
}

.g-year-pill.is-open .g-year-chevron {
  rotate: 180deg;
}
</style>
