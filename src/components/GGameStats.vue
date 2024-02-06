<script setup lang="ts">
import { useGameStore } from '~/stores/game';

const game = useGameStore();
</script>

<template>
  <div v-if="game.state === 'playing'" class="g-game-stats">
    <div class="g-game-stats__stat">
      <span>Round:</span>&nbsp;<b>{{ game.history.length + 1 }}&nbsp;/&nbsp;{{ game.numberOfRounds }}</b>
    </div>

    <div class="g-game-stats__stat">
      <span>Score:</span>&nbsp;<b>{{ game.totalScore }}</b>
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

  &__stat {
    padding: 8px 12px;
    border-radius: 6px;
    background-color: var(--color-bg);
    border: 2px solid var(--color-primary);
    color: var(--color-primary);
  }
}
</style>
