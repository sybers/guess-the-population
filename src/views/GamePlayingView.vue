<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core';
import { computed, ref } from 'vue';
import GButton from '~/components/GButton.vue';
import GGameAnswer from '~/components/GGameAnswer.vue';
import GPopulationRuler from '~/components/GPopulationRuler.vue';
import { formatCompactNumber } from '~/lib/compact-numbers';
import { getScore } from '~/lib/score';
import { isWebGLSupported } from '~/lib/webgl-support';
import { useGameStore } from '~/stores/game';

const game = useGameStore();
const hasSceneFlag = isWebGLSupported();

const guess = ref<number | null>(null);
const isCompleted = ref(false);

const roundScore = computed(() => guess.value === null ? 0 : getScore({ guess: guess.value, population: game.currentCountry.population }));

const formattedGuess = computed(() => guess.value === null ? '' : formatCompactNumber(guess.value));
const formattedCountryPopulation = computed(() => formatCompactNumber(game.currentCountry.population));

function resetState() {
  guess.value = null;
  isCompleted.value = false;
}

function completeRound() {
  if (guess.value === null)
    return;

  isCompleted.value = true;
}

function nextRound() {
  if (guess.value === null)
    return;

  game.endRound({ guess: guess.value });
  resetState();
}

onKeyStroke('Enter', (event) => {
  // A focused button already turns Enter into a click.
  if (game.state !== 'playing' || event.repeat || (event.target as HTMLElement | null)?.closest('button'))
    return;

  // Vue moves focus to the freshly rendered button before Enter's default action runs, which would click it too.
  event.preventDefault();
  if (isCompleted.value)
    nextRound();
  else
    completeRound();
}, { eventName: 'keydown' });
</script>

<template>
  <div class="flex flex-1 flex-col">
    <img
      v-if="!hasSceneFlag"
      :src="`/${game.currentCountry.flag.svg}`"
      alt=""
      class="mb-4 h-16 w-auto self-start shadow-[4px_4px_0_var(--color-shadow)]"
    >
    <p class="text-caption text-text-body">
      What's the population of…
    </p>

    <p class="truncate text-display-l text-text-heading g-display" :title="game.currentCountry.name">
      {{ game.currentCountry.name }}
    </p>

    <GPopulationRuler
      :key="game.currentCountry.code"
      v-model="guess"
      class="mt-4"
      :answer="isCompleted ? game.currentCountry.population : null"
    />

    <GButton v-if="!isCompleted" class="mt-6 w-full" :disabled="guess === null" @click="completeRound">
      Validate answer
    </GButton>
    <template v-else>
      <div class="mt-4 flex items-center justify-center gap-xl lg:gap-4xl">
        <div>
          <span class="text-xs">Your guess</span>
          <GGameAnswer>{{ formattedGuess }}</GGameAnswer>
        </div>

        <div class="line-height mt-5 flex flex-col text-center">
          <span class="text-xl color-text-heading font-bold">{{ roundScore }}</span>
          <span class="">points</span>
        </div>

        <div>
          <span class="text-xs">Correct answer</span>
          <GGameAnswer filled>
            {{ formattedCountryPopulation }}
          </GGameAnswer>
        </div>
      </div>
      <GButton v-autofocus class="mt-6 w-full" @click="nextRound">
        Next round
      </GButton>
    </template>
  </div>
</template>
