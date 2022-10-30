<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore } from '~/store/game';

const game = useGameStore();
const currentRound = computed(() => game.history.previousRounds.length);
</script>

<template>
  <div class="g-game-header-bar flex justify-center gap-12 lg:gap-24">
    <span>Round: <b>{{ currentRound }}/{{ game.numberofRounds }}</b></span>
    <span>Total points: <b>{{ game.history.totalScore }}</b></span>
  </div>
</template>
