<script setup lang="ts">
import { computed } from 'vue'
const game = useGameStore()

const flagURL = computed(() => new URL(`../../export/${game.currentCountry.flag}`, import.meta.url))

game.start(5)
</script>

<template>
  <div v-if="game.state === 'not_started'">
    Starting game...
  </div>
  <div v-else-if="game.state === 'playing'">
    <div>
      <img max-w-sm mx-auto my-4 rounded-md :src="flagURL" alt="Country flag">
      <h1 text-lg>
        What's the population of...
      </h1>
      <h2 text-2xl font-bold>
        {{ game.currentCountry.name }}
      </h2>
      <template v-if="!game.currentRoundCompleted">
        <GSmartNumberInput v-model="game.currentGuess" autofocus w-xl placeholder="Type in a number (e.g. 12k, 48M, 1.2B)" @keyup.enter="game.completeRound" />
        <br>
        <GButton :disabled="!game.isCurrentGuessValid" @click="game.completeRound">
          Validate answer
        </GButton>
      </template>
      <template v-else>
        Your answer: {{ game.currentGuessAsNumber.toLocaleString() }}<br>
        Correct answer: {{ game.currentCountry.population.toLocaleString() }}<br>
        <template v-if="game.currentGuessAsNumber === game.currentCountry.population">
          Wow ! this is the perfect answer !
        </template>
        <template v-else>
          points: {{ game.currentRoundPoints }}
        </template>
        <br>
        <GButton @click="game.nextRound">
          Next round
        </GButton>
      </template>
    </div>
  </div>
  <div v-else-if="game.state === 'finished'">
    Game finished !
    <br>
    You scored: {{ game.score }}
  </div>
</template>
