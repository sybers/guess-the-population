import { acceptHMRUpdate, defineStore } from 'pinia';
import { computed, ref } from 'vue';
import countriesJSON from '../../export/countries.json';
import { useGameRoundStore } from './gameRound';
import { useGameHistoryStore } from './gameHistory';
import { calculateScore, percentageToAnswer } from '~/lib/score';

export enum GameState {
  NotStarted = 1,
  Playing,
  Finished,
}
export interface Country {
  name: string
  code: string
  population: number
  flag: string
}

export interface GameSettings {
  rounds: number
  difficulty: 'easy' | 'normal' | 'hard'
}

export const useGameStore = defineStore('game', () => {
  const round = useGameRoundStore();
  const history = useGameHistoryStore();

  const gameSettings = reactive<GameSettings>({
    rounds: 5,
    difficulty: 'normal',
  });

  const state = ref<GameState>(GameState.NotStarted);

  const countries = ref<Country[]>(Object.values(countriesJSON));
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
    if (history.previousRounds.length >= gameSettings.rounds) {
      state.value = GameState.Finished;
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

  const start = ({ settings }: { settings: GameSettings }) => {
    Object.assign(gameSettings, settings);
    state.value = GameState.Playing;

    selectRandomCountry();
  };

  return {
    state,
    countries,
    numberofRounds: toRef(gameSettings.rounds),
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
