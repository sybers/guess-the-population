<script setup lang="ts">
import { formatCompactNumber } from '~/lib/compact-numbers';

const game = useGameStore();
const flagURL = computed(() => new URL(`../../export/${game.currentCountry.flag.svg}`, import.meta.url));

onKeyStroke('Enter', () => {
  if (game.state === GameState.Playing && game.round.isCompleted)
    game.nextRound();
}, { eventName: 'keydown' });
</script>

<template>
  <div>
    <div>
      <p class="text-[var(--color-text-body)]">
        What's the population of...
      </p>
      <p class="text-6xl font-900">
        {{ game.currentCountry.name }}
      </p>
    </div>
    <GFlag class="mx-auto my-4 h-[200px] lg:h-[300px] w-full" :src="flagURL.toString()" />

    <template v-if="!game.round.isCompleted">
      <h2 class="text-2xl font-bold">
        Enter your guess
      </h2>
      <GSmartNumberInput v-model="game.round.guess" autofocus class="mt-2 w-full" placeholder="Type in a number (e.g. 12k, 48M, 1.2B)" @keyup.enter="game.round.complete" />
      <br>
      <GButton class="mt-6 w-full" :disabled="!game.round.isGuessValid" @click="game.round.complete">
        Validate answer
      </GButton>
    </template>
    <template v-else>
      <div class="g-round-result">
        <div>
          <span class="text-xs">Your guess</span>
          <span class="g-game-answer">
            {{ formatCompactNumber(game.round.guessAsNumber).toUpperCase() }}
          </span>
        </div>

        <div class="text-center mt-5 flex flex-col line-height">
          <span class="font-bold text-xl lh-[18px]">{{ game.roundScore }}</span>
          <span class="text-[var(--color-text-body)] lh-[18px]">points</span>
        </div>

        <div>
          <span class="text-xs">Correct answer</span>
          <span class="g-game-answer g-game-answer--filled">
            {{ formatCompactNumber(game.currentCountry.population).toUpperCase() }}
          </span>
        </div>
      </div>
      <GButton class="mt-6 w-full" @click="game.nextRound">
        Next round
      </GButton>
    </template>
  </div>
</template>

<style scoped lang="scss">
.g-round-result {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 36px;
}

.g-game-answer {
  display: block;
  flex-grow: 1;
  font-size: 24px;
  padding: 8px 16px;
  color: var(--color-primary);
  border: 2px solid var(--color-primary);
  border-radius: 12px;
  font-weight: 900;
  letter-spacing: .05em;
  text-align: center;

  &--filled {
    background-color: var(--color-primary);
    color: var(--color-text-heading);
  }

  @media (min-width: 1024px) {
    font-size: 36px;
    padding: 12px 40px;
  }
}
</style>
