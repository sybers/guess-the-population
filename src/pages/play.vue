<script setup lang="ts">
import { computed } from 'vue';
import { onKeyDown } from '@vueuse/core';
import { useGameStore } from '~/store/game';

import { formatCompactNumber } from '~/lib/compact-numbers';

import GTwoPanes from '~/components/GTwoPanes.vue';
import GSmartNumberInput from '~/components/GSmartNumberInput.vue';
import GButton from '~/components/GButton.vue';
import GFlag from '~/components/GFlag.vue';

const game = useGameStore();
const flagURL = computed(() => new URL(`../../export/${game.currentCountry.flag}`, import.meta.url));

game.start(5);

onKeyDown('Enter', () => {
  if (game.state === 'playing' && game.round.isCompleted)
    game.nextRound();
  else if (game.state === 'finished')
    location.replace('/');
});
</script>

<template>
  <GTwoPanes v-if="game.state === 'playing'">
    <template #left>
      <div class="-mb-8">
        <p class="text-[var(--color-text-body)]">
          What's the population of...
        </p>
        <p class="text-6xl font-900">
          {{ game.currentCountry.name }}
        </p>
      </div>
      <GFlag class="mx-auto my-4 h-[200px] lg:h-[400px] w-full" :src="flagURL.toString()" />
    </template>
    <template #right>
      <template v-if="!game.round.isCompleted">
        <h2 class="text-2xl font-bold">
          Enter your guess
        </h2>
        <GSmartNumberInput v-model="game.round.guess" autofocus class="mt-2 lg:min-w-md" placeholder="Type in a number (e.g. 12k, 48M, 1.2B)" @keyup.enter="game.round.complete" />
        <br>
        <GButton class="mt-6" :disabled="!game.round.isGuessValid" @click="game.round.complete">
          Validate answer
        </GButton>
      </template>
      <template v-else>
        <div class="g-round-result">
          <div>
            <span class="text-lg">Your guess</span>
            <div class="g-game-answer">
              {{ formatCompactNumber(game.round.guessAsNumber).toUpperCase() }}
            </div>
          </div>

          <div class="text-center mt-5 flex flex-col line-height">
            <span class="font-bold text-xl lh-[18px]">{{ game.roundScore }}</span>
            <span class="text-[var(--color-text-body)] lh-[18px]">points</span>
          </div>

          <div>
            <span class="text-lg">Correct answer</span>
            <div class="g-game-answer g-game-answer--filled">
              {{ formatCompactNumber(game.currentCountry.population).toUpperCase() }}
            </div>
          </div>
        </div>
        <GButton class="mt-6" @click="game.nextRound">
          Next round
        </GButton>
      </template>
    </template>
  </GTwoPanes>
  <div v-if="game.state === 'finished'">
    Game finished !
    <br>
    You scored: {{ game.history.totalScore }}
  </div>
</template>

<style scoped lang="scss">
.g-round-result {
  display: flex;
  align-items: center;
  gap: 42px;
}

.g-game-answer {
  font-size: 36px;
  padding: 12px 40px;
  color: var(--color-primary);
  border: 2px solid var(--color-primary);
  border-radius: 12px;
  min-width: 180px;
  font-weight: 900;
  letter-spacing: .05em;
  text-align: center;

  &--filled {
    background-color: var(--color-primary);
    color: var(--color-text-heading);
  }
}
</style>
