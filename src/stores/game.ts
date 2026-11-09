import type { PlayableCountry, WorldMap, YearData } from '~/types';
import { acceptHMRUpdate, defineStore } from 'pinia';
import { computed, reactive, ref, shallowRef } from 'vue';
import { LATEST_YEAR, loadYearWithMap, prefetchAround } from '~/assets/years';
import { getScore } from '~/lib/score';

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

function joinCountries(data: YearData, map: WorldMap): Record<string, PlayableCountry> {
  return Object.fromEntries(Object.entries(data.countries).map(([code, country]) => [code, { ...map[code], ...country }]));
}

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

  const year = ref(LATEST_YEAR);
  const loaded = shallowRef<{ data: YearData; map: WorldMap } | null>(null);
  const isLoading = computed(() => loaded.value?.data.year !== year.value);
  const worldMap = computed(() => loaded.value?.map ?? null);
  const countries = computed(() => (loaded.value ? joinCountries(loaded.value.data, loaded.value.map) : {}));

  /** The wheel can move on before a year arrives; only the last year asked for is applied. */
  async function selectYear(next: number) {
    year.value = next;
    const result = await loadYearWithMap(next);
    if (year.value !== next)
      return;
    loaded.value = result;
    prefetchAround(next);
  }

  const currentCountryCode = ref<string | null>(null);
  const currentCountry = computed(() => countries.value[currentCountryCode.value ?? '']);

  const history = ref<PreviousRound[]>([]);
  const revealedGuess = ref<number | null>(null);
  const spotlightCode = ref<string | null>(null);
  const totalScore = computed(() => history.value.reduce((total, { countryCode, guess }) => {
    return total + getScore({ guess, population: countries.value[countryCode].population });
  }, 0));

  function getRandomCountryCodeNeverGuessed() {
    const alreadyGuessedCountryCodes = history.value.map(round => round.countryCode);
    const countryCodesNeverGuessed = getCountryCodesNeverGuessed({
      countryCodes: Object.keys(countries.value),
      alreadyGuessedCountryCodes,
    });

    const randomCountryIndex = Math.floor(Math.random() * countryCodesNeverGuessed.length);

    return countryCodesNeverGuessed[randomCountryIndex];
  }

  function revealRound({ guess }: { guess: number }) {
    revealedGuess.value = guess;
  }

  function endRound({ guess }: { guess: number }) {
    revealedGuess.value = null;
    history.value.push({ guess, countryCode: currentCountry.value.code });

    if (history.value.length >= settings.rounds) {
      state.value = 'finished';
      return;
    }

    currentCountryCode.value = getRandomCountryCodeNeverGuessed();
  }

  function start({ settings: configSettings }: { settings: GameSettings }) {
    if (isLoading.value)
      throw new Error(`cannot start before ${year.value} has loaded`);
    history.value = [];
    revealedGuess.value = null;
    spotlightCode.value = null;
    currentCountryCode.value = null;

    settings.rounds = configSettings.rounds;
    state.value = 'playing';

    currentCountryCode.value = getRandomCountryCodeNeverGuessed();
  }

  function playAgain() {
    start({ settings: { rounds: settings.rounds } });
  }

  function backToHome() {
    state.value = 'not_started';
    history.value = [];
    revealedGuess.value = null;
    spotlightCode.value = null;
    currentCountryCode.value = null;
  }

  return {
    state,
    year,
    loaded,
    isLoading,
    worldMap,
    selectYear,
    countries,
    numberOfRounds: computed(() => settings.rounds),
    history,
    revealedGuess,
    spotlightCode,
    totalScore,
    currentCountry,
    start,
    revealRound,
    endRound,
    playAgain,
    backToHome,
  };
});

if (import.meta.hot)
  import.meta.hot.accept(acceptHMRUpdate(useGameStore, import.meta.hot));
