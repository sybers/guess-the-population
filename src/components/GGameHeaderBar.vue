<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore } from '~/store/game';

const game = useGameStore();

const totalPoints = computed(() => game.history.totalScore);
const currentRound = computed(() => game.history.previousRounds.length);
const totalRounds = computed(() => game.numberofRounds);
</script>

<template>
  <div class="g-game-header-bar flex justify-center">
    <span>Round: {{ currentRound }}/{{ totalRounds }}</span>
    <span>Total points: {{ totalPoints }}</span>
  </div>
</template>
