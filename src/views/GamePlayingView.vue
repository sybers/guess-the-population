<script setup lang="ts">
import { computed, ref } from 'vue';
import { onKeyStroke } from '@vueuse/core';
import { useGameStore } from '~/stores/game';
import { formatCompactNumber, parseCompactNumber } from '~/lib/compact-numbers';
import { getScore } from '~/lib/score';

import GFlag from '~/components/GFlag.vue';
import GButton from '~/components/GButton.vue';
import GSmartNumberInput from '~/components/GSmartNumberInput.vue';

const game = useGameStore();
const flagURL = computed(() => new URL(`../../export/${game.currentCountry.flag.svg}`, import.meta.url));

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
  <div>
    <div>
      <p class="text-[var(--color-text-body)]">
        What's the population of...
      </p>
      <p class="text-6xl font-900">
        {{ game.currentCountry.name }}
      </p>
    </div>

    <GFlag class="mx-auto my-4 h-[200px] w-full lg:h-[300px]" :src="flagURL.toString()" />

    <template v-if="!isCompleted">
      <h2 class="text-2xl font-bold">
        Enter your guess
      </h2>
      <GSmartNumberInput v-model="guess" autofocus class="mt-2 w-full" placeholder="Type in a number (e.g. 12k, 48M, 1.2B)" @keyup.enter="completeRound" />
      <br>
      <GButton class="mt-6 w-full" :disabled="!isGuessValid" @click="completeRound">
        Validate answer
      </GButton>
    </template>
    <template v-else>
      <div class="g-round-result">
        <div>
          <span class="text-xs">Your guess</span>
          <span class="g-game-answer">{{ formattedGuess }}</span>
        </div>

        <div class="line-height mt-5 flex flex-col text-center">
          <span class="text-xl font-bold lh-[18px]">{{ roundScore }}</span>
          <span class="text-[var(--color-text-body)] lh-[18px]">points</span>
        </div>

        <div>
          <span class="text-xs">Correct answer</span>
          <span class="g-game-answer g-game-answer--filled">{{ formattedCountryPopulation }}</span>
        </div>
      </div>
      <GButton class="mt-6 w-full" @click="nextRound">
        Next round
      </GButton>
    </template>
  </div>
</template>

<style scoped lang="scss">
.g-round-result {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 36px;
}

.g-game-answer {
  display: block;
  flex-grow: 1;
  font-size: 24px;
  padding: 8px 16px;
  color: var(--color-primary);
  border: 2px solid var(--color-primary);
  border-radius: 12px;
  font-weight: 900;
  letter-spacing: 0.05em;
  text-align: center;

  &--filled {
    background-color: var(--color-primary);
    color: var(--color-text-heading);
  }

  @media (min-width: 1024px) {
    font-size: 36px;
    padding: 12px 40px;
  }
}
</style>
