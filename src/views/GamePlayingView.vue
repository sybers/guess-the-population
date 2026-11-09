<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core';
import { computed, ref } from 'vue';
import GButton from '~/components/GButton.vue';
import GPopulationRuler from '~/components/GPopulationRuler.vue';
import GRoundScore from '~/components/GRoundScore.vue';
import { isWebGLSupported } from '~/lib/webgl-support';
import { isPastYear } from '~/lib/year-tense';
import { useGameStore } from '~/stores/game';

const game = useGameStore();
const hasSceneFlag = isWebGLSupported();
const question = computed(() => `In ${game.year}, ${isPastYear(game.year) ? 'what was' : 'what\'s'} the population of…`);

const guess = ref<number | null>(null);
const isRevealed = computed(() => game.revealedGuess !== null);
const isLastRound = computed(() => game.history.length + 1 >= game.numberOfRounds);

function completeRound() {
  if (guess.value === null)
    return;

  game.revealRound({ guess: guess.value });
}

function nextRound() {
  if (game.revealedGuess === null)
    return;

  game.endRound({ guess: game.revealedGuess });
  guess.value = null;
}

onKeyStroke('Enter', (event) => {
  // A focused button already turns Enter into a click.
  if (game.state !== 'playing' || event.repeat || (event.target as HTMLElement | null)?.closest('button'))
    return;

  // Vue moves focus to the freshly rendered button before Enter's default action runs, which would click it too.
  event.preventDefault();
  if (isRevealed.value)
    nextRound();
  else
    completeRound();
}, { eventName: 'keydown' });
</script>

<template>
  <div class="flex flex-1 flex-col">
    <img
      v-if="!hasSceneFlag"
      :src="`/${game.currentCountry.flag}`"
      alt=""
      class="mb-4 h-16 w-auto self-start shadow-[4px_4px_0_var(--color-shadow)]"
    >
    <p class="text-caption text-text-body">
      {{ question }}
    </p>

    <p class="truncate text-display-l text-text-heading g-display" :title="game.currentCountry.name">
      {{ game.currentCountry.name }}
    </p>

    <GPopulationRuler
      :key="game.currentCountry.code"
      v-model="guess"
      class="mt-4"
      :answer="isRevealed ? game.currentCountry.population : null"
    >
      <template #reveal>
        <GRoundScore
          v-if="game.revealedGuess !== null"
          :guess="game.revealedGuess"
          :population="game.currentCountry.population"
        />
      </template>
    </GPopulationRuler>

    <GButton v-if="!isRevealed" class="mt-6 w-full" :disabled="guess === null" @click="completeRound">
      Validate answer
    </GButton>
    <GButton v-else v-autofocus class="mt-6 w-full" @click="nextRound">
      {{ isLastRound ? 'See results' : 'Next round' }} →
    </GButton>
  </div>
</template>
