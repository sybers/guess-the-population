<script setup lang="ts">
import { useGameStore } from '~/stores/game';

const game = useGameStore();
</script>

<template>
  <div class="w-full flex">
    <div class="color-primary grow p-4 text-center">
      <span>Round:</span>&nbsp;<b>{{ game.history.length + 1 }}&nbsp;/&nbsp;{{ game.numberOfRounds }}</b>
    </div>

    <div class="color-primary grow p-4 text-center">
      <span>Score:</span>&nbsp;<b>{{ game.totalScore }}</b>
    </div>
  </div>
</template>
