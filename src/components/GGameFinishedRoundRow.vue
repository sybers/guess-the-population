<script setup lang="ts">
import type { Country } from '~/types';
import { computed } from 'vue';
import { formatCompactNumber } from '~/lib/compact-numbers';

const props = defineProps<{
  roundIndex: number;
  country: Country;
  guess: number;
  roundScore: number;
}>();

const formattedGuess = computed(() => formatCompactNumber(props.guess).toUpperCase());
const formattedPopulation = computed(() => formatCompactNumber(props.country.population).toUpperCase());
const flagSrc = computed(() => `/${props.country.flag.svg}`);
</script>

<template>
  <article
    class="flex flex-col gap-4 border-2 border-primary/30 rounded-xl bg-bg-muted/50 p-4 sm:flex-row sm:items-center sm:gap-6"
  >
    <div class="flex items-center gap-3 sm:min-w-[140px]">
      <span class="text-sm text-text-body font-mono tabular-nums">
        #{{ roundIndex }}
      </span>
      <img
        :src="flagSrc"
        :alt="`${country.name} flag`"
        class="h-10 w-14 shrink-0 rounded object-cover shadow-md"
        loading="lazy"
      >
      <p class="min-w-0 truncate text-text-heading font-600" :title="country.name">
        {{ country.name }}
      </p>
    </div>

    <div class="flex flex-1 flex-wrap items-center justify-between gap-4 sm:justify-end">
      <div class="flex flex-wrap items-baseline gap-2 text-sm">
        <span class="text-text-body">Your guess</span>
        <span class="rounded-lg bg-bg px-2 py-1 text-base text-primary font-bold font-mono tabular-nums">
          {{ formattedGuess }}
        </span>
        <span class="text-text-body">→</span>
        <span class="text-text-body">Answer</span>
        <span class="rounded-lg bg-primary/20 px-2 py-1 text-base text-text-heading font-bold font-mono tabular-nums">
          {{ formattedPopulation }}
        </span>
      </div>
      <div class="text-right">
        <p class="text-xs text-text-body">
          Points
        </p>
        <p class="text-xl text-primary font-bold tabular-nums">
          {{ roundScore }}
        </p>
      </div>
    </div>
  </article>
</template>
