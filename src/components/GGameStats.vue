<script setup lang="ts">
import { GameState, useGameStore } from '~/store/game';

const game = useGameStore();
</script>

<template>
  <div v-if="game.state === GameState.Playing" class="g-game-stats">
    <div class="g-game-stats__stat">
      <span>Round:</span>&nbsp;<b>{{ game.history.previousRounds.length + 1 }}&nbsp;/&nbsp;{{ game.numberofRounds }}</b>
    </div>

    <div class="g-game-stats__stat">
      <span>Total points:</span>&nbsp;<b>{{ game.history.totalScore }}</b>
    </div>
  </div>
</template>

<style scoped lang="scss">
.g-game-stats {
  display: flex;
  gap: 36px;
  padding: 12px;
  border-radius: 12px;
  background-color: #242629;

  @media (min-width: 1024px) {
    display: inline-flex;
  }

  &__stat {
    padding: 8px 12px;
    border-radius: 6px;
    background-color: var(--color-bg);
    border: 2px solid var(--color-primary);
    color: var(--color-primary);
  }
}
</style>
