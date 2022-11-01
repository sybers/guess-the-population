<script setup lang="ts">
import { useGameStore } from '~/store/game';

const game = useGameStore();
</script>

<template>
  <div>
    Game finished !
    <br>
    You scored: {{ game.history.totalScore }}
  </div>
</template>
