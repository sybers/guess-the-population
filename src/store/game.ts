import { acceptHMRUpdate, defineStore } from 'pinia';
import { computed, ref } from 'vue';
import countriesJSON from '../../export/countries.json';
import { useGameRoundStore } from './gameRound';
import { useGameHistoryStore } from './gameHistory';
import { calculateScore, percentageToAnswer } from '~/lib/score';

type GameState = 'not_started' | 'playing' | 'finished';

export const useGameStore = defineStore('game', () => {
  const round = useGameRoundStore();
  const history = useGameHistoryStore();

  const state = ref<GameState>('not_started');
  const numberofRounds = ref(1);

  const countries = ref(Object.values(countriesJSON));
  const countriesNotInPreviousRounds = computed(() => {
    return countries.value.filter(country => history.previousRounds.findIndex(round => round.country.code === country.code) === -1);
  });

  const currentCountryIndex = ref(0);
  const currentCountry = computed(() => countriesNotInPreviousRounds.value[currentCountryIndex.value]);

  const roundScore = computed(() => calculateScore(currentCountry.value.population, round.guessAsNumber));

  const selectRandomCountry = () => {
    const index = Math.floor(Math.random() * countriesNotInPreviousRounds.value.length);
    currentCountryIndex.value = index;
  };
  const nextRound = () => {
    if (history.previousRounds.length >= numberofRounds.value) {
      state.value = 'finished';
    }
    else {
      history.add({
        country: currentCountry.value,
        guess: round.guessAsNumber,
        percentageToAnswer: percentageToAnswer(currentCountry.value.population, round.guessAsNumber),
        points: roundScore.value,
      });

      round.reset();

      selectRandomCountry();
    }
  };

  const start = (numberOfRounds: number) => {
    numberofRounds.value = numberOfRounds;
    state.value = 'playing';

    selectRandomCountry();
  };

  return {
    state,
    countries,
    numberofRounds,
    history,
    round,
    roundScore,
    currentCountry,
    start,
    nextRound,
  };
});

if (import.meta.hot)
  import.meta.hot.accept(acceptHMRUpdate(useGameStore, import.meta.hot));
