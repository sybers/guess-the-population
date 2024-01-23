import { acceptHMRUpdate, defineStore } from 'pinia';
import { computed, ref } from 'vue';

import { parseCompactNumber } from '~/lib/compact-numbers';

export interface Country {
  name: string
  code: string
  population: number
  flag: string
}

export interface GameRound {
  country: Country
  guess: number
  percentageToAnswer: number
  points: number
}

export const useGameRoundStore = defineStore('gameRound', () => {
  const guess = ref('');
  const isCompleted = ref(false);
  const guessAsNumber = computed(() => parseCompactNumber(guess.value));
  const isGuessValid = computed(() => !isNaN(guessAsNumber.value));

  const reset = () => {
    if (!isCompleted.value)
      return;

    guess.value = '';
    isCompleted.value = false;
  };

  const complete = () => {
    if (!isGuessValid.value)
      return;
    isCompleted.value = true;
  };

  return {
    guess,
    guessAsNumber,
    isGuessValid,
    isCompleted,
    complete,
    reset,
  };
});

if (import.meta.hot)
  import.meta.hot.accept(acceptHMRUpdate(useGameRoundStore, import.meta.hot));
