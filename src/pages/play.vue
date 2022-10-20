<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore } from '~/store/game';

import GGameHeaderBar from '~/components/GGameHeaderBar.vue';
import GSmartNumberInput from '~/components/GSmartNumberInput.vue';
import GButton from '~/components/GButton.vue';
import GFlag from '~/components/GFlag.vue';

const game = useGameStore();

const flagURL = computed(() => new URL(`../../export/${game.currentCountry.flag}`, import.meta.url));

game.start(5);
</script>

<template>
  <div v-if="game.state === 'not_started'">
    Starting game...
  </div>
  <div v-else-if="game.state === 'playing'" class="text-center">
    <GGameHeaderBar />
    <GFlag class="mx-auto my-4" :src="flagURL.toString()" />
    <h1 class="text-lg">
      What's the population of...
    </h1>
    <h2 class="text-2xl font-bold">
      {{ game.currentCountry.name }}
    </h2>
    <template v-if="!game.round.isCompleted">
      <GSmartNumberInput v-model="game.round.guess" autofocus class="lg:min-w-xl" placeholder="Type in a number (e.g. 12k, 48M, 1.2B)" @keyup.enter="game.round.complete" />
      <br>
      <GButton :disabled="!game.round.isGuessValid" @click="game.round.complete">
        Validate answer
      </GButton>
    </template>
    <template v-else>
      Your answer: {{ game.round.guessAsNumber.toLocaleString() }}<br>
      Correct answer: {{ game.currentCountry.population.toLocaleString() }}<br>
      <template v-if="game.round.guessAsNumber === game.currentCountry.population">
        Wow ! this is the perfect answer !
      </template>
      <template v-else>
        points: {{ game.roundScore }}
      </template>
      <br>
      <GButton @click="game.nextRound">
        Next round
      </GButton>
    </template>
  </div>
  <div v-else-if="game.state === 'finished'">
    Game finished !
    <br>
    You scored: {{ game.history.totalScore }}
  </div>
</template>
