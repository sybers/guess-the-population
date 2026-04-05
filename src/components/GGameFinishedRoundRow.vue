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
    class="grid grid-cols-1 gap-4 border-2 border-primary/30 rounded-xl bg-bg-muted/50 p-4 sm:grid-cols-[auto_auto_minmax(0,1fr)_minmax(12rem,auto)_4.5rem] sm:items-center sm:gap-x-4 sm:gap-y-0"
  >
    <div class="flex min-w-0 items-center gap-3 sm:contents">
      <span class="shrink-0 text-sm text-text-body font-mono tabular-nums">
        #{{ roundIndex }}
      </span>
      <img
        :src="flagSrc"
        :alt="`${country.name} flag`"
        class="h-10 w-14 shrink-0 rounded object-cover shadow-md"
        loading="lazy"
      >
      <p class="min-w-0 flex-1 truncate text-text-heading font-600 sm:min-w-0" :title="country.name">
        {{ country.name }}
      </p>
    </div>

    <div class="min-w-0 overflow-x-auto sm:min-w-0 sm:justify-self-end">
      <div class="inline-flex flex-nowrap items-baseline gap-2 text-sm whitespace-nowrap">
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
    </div>

    <div class="text-right sm:min-w-[4.5rem]">
      <p class="text-xs text-text-body">
        Points
      </p>
      <p class="text-xl text-primary font-bold tabular-nums">
        {{ roundScore }}
      </p>
    </div>
  </article>
</template>
