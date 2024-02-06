import { computed, reactive, ref, toRef } from 'vue';
import { acceptHMRUpdate, defineStore } from 'pinia';
import countriesJSON from '../../export/countries.json';
import { getScore } from '~/lib/score';
import type { Country } from '~/types';

export type GameState = 'not_started' | 'playing' | 'finished';

export interface GameSettings {
  rounds: number;
}

export interface PreviousRound {
  countryCode: string;
  guess: number;
}

const DEFAULT_GAME_SETTINGS: GameSettings = {
  rounds: 5,
};

function getCountryCodesNeverGuessed({
  countryCodes,
  alreadyGuessedCountryCodes,
}: {
  countryCodes: string[];
  alreadyGuessedCountryCodes: string[];
}): string[] {
  return countryCodes.filter(code => !alreadyGuessedCountryCodes.includes(code));
}

export const useGameStore = defineStore('game', () => {
  const settings = reactive<GameSettings>(DEFAULT_GAME_SETTINGS);

  const state = ref<GameState>('not_started');

  const countries: Record<string, Country> = countriesJSON;

  const currentCountryCode = ref<string | null>(null);
  const currentCountry = computed(() => countries[currentCountryCode.value ?? '']);

  const history = ref<PreviousRound[]>([]);
  const totalScore = computed(() => history.value.reduce((total, { countryCode, guess }) => {
    return total + getScore({ guess, population: countries[countryCode].population });
  }, 0));

  function getRandomCountryCodeNeverGuessed() {
    const alreadyGuessedCountryCodes = history.value.map(round => round.countryCode);
    const countryCodesNeverGuessed = getCountryCodesNeverGuessed({
      countryCodes: Object.values(countries).map(({ code }) => code),
      alreadyGuessedCountryCodes,
    });

    const randomCountryIndex = Math.floor(Math.random() * countryCodesNeverGuessed.length);

    return countryCodesNeverGuessed[randomCountryIndex];
  }

  function endRound({ guess }: { guess: number }) {
    if (history.value.length >= settings.rounds) {
      state.value = 'finished';
      return;
    }

    history.value.push({ guess, countryCode: currentCountry.value.code });

    currentCountryCode.value = getRandomCountryCodeNeverGuessed();
  }

  function start(configuration: { settings: GameSettings }) {
    Object.assign(configuration.settings, settings);
    state.value = 'playing';

    currentCountryCode.value = getRandomCountryCodeNeverGuessed();
  }

  return {
    state,
    countries,
    numberOfRounds: toRef(settings.rounds),
    history,
    totalScore,
    currentCountry,
    start,
    endRound,
  };
});

if (import.meta.hot)
  import.meta.hot.accept(acceptHMRUpdate(useGameStore, import.meta.hot));
