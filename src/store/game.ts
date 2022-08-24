import { acceptHMRUpdate, defineStore } from 'pinia'
import { computed, ref } from 'vue'
import countriesJSON from '../../export/countries.json'

type GameState = 'not_started' | 'playing' | 'finished'

interface Country {
  name: string
  code: string
  population: number
  flag: string
}

interface GameRound {
  country: Country
  guess: number
  distanceToAnswer: number
  points: number
}

function calculateRoundPoints(percentageToAnswer: number): number {
  if (percentageToAnswer < 5)
    return 5000

  if (percentageToAnswer > 100)
    return 0

  return Math.abs(Math.round(5000 - (5000 * percentageToAnswer) / 100))
}

export const useGameStore = defineStore('game', () => {
  const previousRounds = ref<GameRound[]>([])
  const numberofRounds = ref(1)
  const state = ref<GameState>('not_started')
  const score = computed(() => previousRounds.value.reduce((totalPoints, round) => totalPoints + round.points, 0))

  const countries = ref(Object.values(countriesJSON))
  const countriesNotInPreviousRounds = computed(() => {
    return countries.value.filter(country => previousRounds.value.findIndex(round => round.country.code === country.code) === -1)
  })

  const currentCountryIndex = ref(0)
  const currentCountry = computed(() => countriesNotInPreviousRounds.value[currentCountryIndex.value])

  const currentGuess = ref(0)
  const currentGuessDistanceToAnswer = computed(() => Math.abs(100 - (currentGuess.value / currentCountry.value.population * 100)))
  const currentRoundPoints = computed(() => calculateRoundPoints(currentGuessDistanceToAnswer.value))

  const currentRoundCompleted = ref(false)
  const completeRound = () => {
    currentRoundCompleted.value = true
  }

  const selectRandomCountry = (): number => Math.floor(Math.random() * countriesNotInPreviousRounds.value.length)
  const nextRound = () => {
    if (previousRounds.value.length >= numberofRounds.value) {
      state.value = 'finished'
    }
    else {
      previousRounds.value.push({
        country: currentCountry.value,
        guess: currentGuess.value,
        distanceToAnswer: currentGuessDistanceToAnswer.value,
        points: calculateRoundPoints(currentGuessDistanceToAnswer.value),
      })

      currentRoundCompleted.value = false
      currentCountryIndex.value = selectRandomCountry()
    }
  }

  const start = (numberOfRounds: number) => {
    numberofRounds.value = numberOfRounds
    state.value = 'playing'

    nextRound()
  }

  return {
    state,
    score,
    countries,
    previousRounds,
    numberofRounds,
    currentGuess,
    currentGuessDistanceToAnswer,
    currentRoundCompleted,

    // getters
    currentCountry,
    currentRoundPoints,

    // actions
    start,
    completeRound,
    nextRound,
  }
})

if (import.meta.hot)
  import.meta.hot.accept(acceptHMRUpdate(useGameStore, import.meta.hot))
