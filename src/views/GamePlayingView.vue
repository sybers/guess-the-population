<script setup lang="ts">
import { computed, ref } from 'vue';
import { onKeyStroke } from '@vueuse/core';
import { useGameStore } from '~/stores/game';
import { formatCompactNumber, parseCompactNumber } from '~/lib/compact-numbers';
import { getScore } from '~/lib/score';

import GFlag from '~/components/GFlag.vue';
import GButton from '~/components/GButton.vue';
import GSmartNumberInput from '~/components/GSmartNumberInput.vue';
import GGameAnswer from '~/components/GGameAnswer.vue';

const game = useGameStore();
const flagURL = computed(() => new URL(`../assets/${game.currentCountry.flag.svg}`, import.meta.url));

const guess = ref('');
const isCompleted = ref(false);

const guessAsNumber = computed(() => parseCompactNumber(guess.value));
const isGuessValid = computed(() => !Number.isNaN(guessAsNumber.value));
const roundScore = computed(() => getScore({ guess: guessAsNumber.value, population: game.currentCountry.population }));

const formattedGuess = computed(() => formatCompactNumber(guessAsNumber.value).toUpperCase());
const formattedCountryPopulation = computed(() => formatCompactNumber(game.currentCountry.population).toUpperCase());

function resetState() {
  guess.value = '';
  isCompleted.value = false;
}

function completeRound() {
  if (!isGuessValid.value)
    return;

  isCompleted.value = true;
}

function nextRound() {
  game.endRound({ guess: guessAsNumber.value });
  resetState();
}

onKeyStroke('Enter', () => {
  if (game.state === 'playing' && isCompleted.value)
    nextRound();
}, { eventName: 'keydown' });
</script>

<template>
  <div class="flex flex-1 flex-col">
    <p class="text-text-body">
      What's the population of…
    </p>

    <GFlag class="mx-auto mt-4 h-[160px] w-full lg:h-[300px]" :src="flagURL.toString()" />

    <p class="truncate text-3xl text-text-heading font-900" :title="game.currentCountry.name">
      {{ game.currentCountry.name }}
    </p>

    <template v-if="!isCompleted">
      <h2 class="mt-4 text-2xl text-text-heading font-bold">
        Enter your guess
      </h2>
      <GSmartNumberInput v-model="guess" autofocus class="mt-2 w-full" placeholder="Type in a number (e.g. 12k, 48M, 1.2B)" @keyup.enter="completeRound" />
      <GButton class="mt-6 w-full" size="large" :disabled="!isGuessValid" @click="completeRound">
        Validate answer
      </GButton>
    </template>
    <template v-else>
      <div class="flex items-center justify-center gap-xl lg:gap-4xl">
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
      <GButton class="mt-6 w-full" size="large" @click="nextRound">
        Next round
      </GButton>
    </template>
  </div>
</template>
