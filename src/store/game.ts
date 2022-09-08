import { acceptHMRUpdate, defineStore } from 'pinia'
import { computed, ref } from 'vue'
import countriesJSON from '../../export/countries.json'
import { parseCompactNumber } from '~/lib/compact-numbers'
import { calculateScore, percentageToAnswer } from '~/lib/score'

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

  const currentGuess = ref('')
  const currentGuessAsNumber = computed(() => parseCompactNumber(currentGuess.value))
  const isCurrentGuessValid = computed(() => !isNaN(currentGuessAsNumber.value))
  const currentGuessDistanceToAnswer = computed(() => percentageToAnswer(currentCountry.value.population, currentGuessAsNumber.value))
  const currentRoundPoints = computed(() => calculateScore(currentCountry.value.population, currentGuessAsNumber.value))

  const currentRoundCompleted = ref(false)
  const completeRound = () => {
    if (!isCurrentGuessValid.value)
      return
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
        guess: currentGuessAsNumber.value,
        distanceToAnswer: currentGuessDistanceToAnswer.value,
        points: currentRoundPoints.value,
      })

      currentGuess.value = ''
      currentRoundCompleted.value = false
      currentCountryIndex.value = selectRandomCountry()
    }
  }

  const start = (numberOfRounds: number) => {
    numberofRounds.value = numberOfRounds
    state.value = 'playing'

    currentCountryIndex.value = selectRandomCountry()
  }

  return {
    state,
    score,
    countries,
    previousRounds,
    numberofRounds,
    currentGuess,
    currentGuessAsNumber,
    isCurrentGuessValid,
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
