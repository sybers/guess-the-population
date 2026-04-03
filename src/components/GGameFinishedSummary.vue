<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  totalScore: number;
  roundCount: number;
  averageScore: number;
}>();

const tierMessage = computed(() => {
  const avg = props.averageScore;
  if (avg >= 3500)
    return 'Outstanding intuition!';
  if (avg >= 2500)
    return 'Great job!';
  if (avg >= 1500)
    return 'Solid effort — keep going!';
  return 'Practice makes perfect — play again!';
});
</script>

<template>
  <div class="text-center">
    <p class="text-sm text-text-body tracking-wider uppercase">
      Final score
    </p>
    <p class="mt-1 text-5xl text-text-heading font-900 tabular-nums lg:text-6xl">
      {{ totalScore }}
    </p>
    <p class="mt-3 text-lg text-primary font-600">
      {{ tierMessage }}
    </p>

    <div class="grid grid-cols-2 mt-8 gap-4 text-left sm:mx-auto sm:max-w-md">
      <div class="rounded-xl bg-bg-muted px-4 py-3">
        <p class="text-xs text-text-body">
          Rounds
        </p>
        <p class="mt-1 text-xl text-text-heading font-bold tabular-nums">
          {{ roundCount }}
        </p>
      </div>
      <div class="rounded-xl bg-bg-muted px-4 py-3">
        <p class="text-xs text-text-body">
          Avg. per round
        </p>
        <p class="mt-1 text-xl text-text-heading font-bold tabular-nums">
          {{ Math.round(averageScore) }}
        </p>
      </div>
    </div>
  </div>
</template>
