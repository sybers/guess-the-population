<script setup lang="ts">
import { computed, ref } from 'vue';
import GButton from '~/components/GButton.vue';
import GLogo from '~/components/GLogo.vue';
import GSegmentedControl from '~/components/GSegmentedControl.vue';
import { getBestScore } from '~/lib/best-scores';
import { useGameStore } from '~/stores/game';

const game = useGameStore();

const roundOptions = [5, 10, 15].map(rounds => ({ value: rounds, label: String(rounds) }));
const rounds = ref(10);
const bestScore = computed(() => getBestScore({ year: game.year, rounds: rounds.value }));
const scoreFormatter = new Intl.NumberFormat('en');

const startGame = () => game.start({ settings: { rounds: rounds.value } });
</script>

<template>
  <div class="flex flex-col">
    <GLogo class="w-full" />
    <p class="mt-6 text-lead text-text-body">
      Guess the population of every country on Earth in {{ game.year }}.
    </p>

    <div class="mt-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <GSegmentedControl v-model="rounds" label="Rounds" :options="roundOptions" />
      <p class="text-caption text-text-body">
        Best
        <span class="inline-block min-w-[6.5ch] text-left text-copy g-display" :class="{ 'text-primary': bestScore !== null }">
          {{ bestScore !== null ? scoreFormatter.format(bestScore) : 'None' }}
        </span>
      </p>
    </div>

    <GButton class="mt-8 w-full" @click="startGame">
      Let's play
    </GButton>
  </div>
</template>
