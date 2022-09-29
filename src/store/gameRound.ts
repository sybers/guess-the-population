import { acceptHMRUpdate, defineStore } from 'pinia';
import { ref } from 'vue';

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
  const guessAsNumber = computed(() => parseCompactNumber(guess.value));
  const isGuessValid = computed(() => !isNaN(guessAsNumber.value));
  const isCompleted = ref(false);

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
  };
});

if (import.meta.hot)
  import.meta.hot.accept(acceptHMRUpdate(useGameRoundStore, import.meta.hot));
