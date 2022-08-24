<script setup lang="ts">
import { computed } from 'vue'
const game = useGameStore()

const flagURL = computed(() => new URL(`../../export/${game.currentCountry.flag}`, import.meta.url))
</script>

<template>
  <div v-if="game.state === 'not_started'">
    Game not started, start game ?
    <br>
    <button @click="game.start(2)">
      Start game
    </button>
  </div>
  <div v-else-if="game.state === 'playing'">
    <div>
      <h1 text-lg>
        What's the population of the following country?
      </h1>
      <h2 text-2xl font-bold>
        {{ game.currentCountry.name }}
      </h2>
      <img max-w-sm mx-auto my-4 :src="flagURL" alt="Country flag">
      <template v-if="!game.currentRoundCompleted">
        <input v-model="game.currentGuess" placeholder="Enter your guess" type="number">
        <br>
        <button @click="game.completeRound">
          Validate answer
        </button>
      </template>
      <template v-else>
        Your answer: {{ game.currentGuess.toLocaleString() }}<br>
        Correct answer: {{ game.currentCountry.population.toLocaleString() }}<br>
        <template v-if="game.currentGuess === game.currentCountry.population">
          Wow ! this is the perfect answer !
        </template>
        <template v-else>
          points: {{ game.currentRoundPoints }}
        </template>
        <br>
        <button @click="game.nextRound">
          Next round
        </button>
      </template>
    </div>
  </div>
  <div v-else-if="game.state === 'finished'">
    Game finished !
    <br>
    You scored: {{ game.score }}
  </div>
</template>

<route lang="yaml">
meta:
  layout: home
</route>
