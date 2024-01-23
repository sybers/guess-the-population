import { acceptHMRUpdate, defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { GameRound } from './gameRound';

export const useGameHistoryStore = defineStore('gameHistory', () => {
  const previousRounds = ref<GameRound[]>([]);

  const add = (round: GameRound) => {
    previousRounds.value = [...previousRounds.value, round];
  };

  const totalScore = computed(() => previousRounds.value.reduce((sum, { points }) => sum + points, 0));

  return {
    add,
    totalScore,
    previousRounds,
  };
});

if (import.meta.hot)
  import.meta.hot.accept(acceptHMRUpdate(useGameHistoryStore, import.meta.hot));
