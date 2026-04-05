<script setup lang="ts">
import { computed } from 'vue';
import GButton from '~/components/GButton.vue';
import GGameFinishedRoundRow from '~/components/GGameFinishedRoundRow.vue';

import GGameFinishedSummary from '~/components/GGameFinishedSummary.vue';
import { getScore } from '~/lib/score';
import { useGameStore } from '~/stores/game';

const game = useGameStore();

const roundCount = computed(() => game.history.length);

const averageScore = computed(() => {
  const n = roundCount.value;
  if (n === 0)
    return 0;
  return game.totalScore / n;
});

const roundsBreakdown = computed(() =>
  game.history.map((round, index) => ({
    roundIndex: index + 1,
    country: game.countries[round.countryCode],
    guess: round.guess,
    roundScore: getScore({
      guess: round.guess,
      population: game.countries[round.countryCode].population,
    }),
  })),
);
</script>

<template>
  <div class="mx-auto flex h-full min-h-0 w-full max-w-2xl flex-1 flex-col">
    <div class="min-h-0 flex-1 overflow-y-auto pb-4">
      <div class="flex flex-col gap-10">
        <header class="text-center">
          <h1 class="text-3xl text-text-heading font-900 lg:text-4xl">
            Game over
          </h1>
          <p class="mt-2 text-text-body">
            Here is how you did in this game.
          </p>
        </header>

        <GGameFinishedSummary
          :total-score="game.totalScore"
          :round-count="roundCount"
          :average-score="averageScore"
        />

        <section>
          <h2 class="mb-4 text-lg text-text-heading font-bold">
            Round breakdown
          </h2>
          <ul class="flex flex-col gap-3">
            <li v-for="row in roundsBreakdown" :key="`${row.country.code}-${row.roundIndex}`">
              <GGameFinishedRoundRow
                :round-index="row.roundIndex"
                :country="row.country"
                :guess="row.guess"
                :round-score="row.roundScore"
              />
            </li>
          </ul>
        </section>
      </div>
    </div>

    <div
      class="shrink-0 border-t border-primary/20 pt-4 pb-20 sm:pb-16 md:pb-12"
    >
      <div class="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <GButton class="w-full sm:max-w-xs" size="large" @click="game.playAgain()">
          Play again
        </GButton>
        <GButton class="w-full sm:max-w-xs" type="secondary" size="large" @click="game.backToHome()">
          Back to home
        </GButton>
      </div>
    </div>
  </div>
</template>
