<script setup lang="ts">
import type { PlayableCountry } from '~/types';
import { computed, ref, watch } from 'vue';
import { ACCURACY_TONE_COLOR_VAR, accuracyTone } from '~/lib/accuracy';
import { formatCompactNumber } from '~/lib/compact-numbers';
import { getAccuracyRatio, getScore } from '~/lib/score';

const props = defineProps<{
  country: PlayableCountry;
  guess: number;
  active: boolean;
}>();

defineEmits<{
  select: [];
}>();

const answer = computed(() => ({ guess: props.guess, population: props.country.population }));
const score = computed(() => getScore(answer.value));
const toneColor = computed(() => `var(${ACCURACY_TONE_COLOR_VAR[accuracyTone(getAccuracyRatio(answer.value))]})`);
const scoreFormatter = new Intl.NumberFormat('en');

const row = ref<HTMLElement | null>(null);
watch(() => props.active, (active) => {
  if (active)
    row.value?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
});
</script>

<template>
  <button
    ref="row"
    type="button"
    class="row grid grid-cols-[auto_minmax(0,1fr)_auto] w-full cursor-pointer items-center gap-3 px-3 py-2 text-left"
    :class="{ 'row--active': active }"
    :aria-pressed="active"
    @click="$emit('select')"
  >
    <img :src="`/${country.flag}`" alt="" class="h-5 w-7 object-cover" loading="lazy">
    <span class="min-w-0">
      <span class="block truncate text-copy text-text-heading font-bold">{{ country.name }}</span>
      <span class="block text-caption text-text-body tabular-nums">
        {{ formatCompactNumber(guess) }} <span class="opacity-60">/</span> {{ formatCompactNumber(country.population) }}
      </span>
    </span>
    <span class="text-lead g-display" :style="{ color: toneColor }">{{ scoreFormatter.format(score) }}</span>
  </button>
</template>

<style scoped>
.row {
  border-left: 3px solid transparent;
  transition: background 150ms ease-out;
}

.row:hover,
.row--active {
  background: var(--color-shadow);
}

.row--active {
  border-left-color: var(--color-primary);
}

.row:focus-visible {
  outline: 2px solid var(--color-text-heading);
  outline-offset: -2px;
}
</style>
