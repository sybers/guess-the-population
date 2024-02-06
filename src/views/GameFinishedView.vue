<script setup lang="ts">
import { useGameStore } from '~/stores/game';

const game = useGameStore();

const reloadPage = () => window.location.reload();
</script>

<template>
  <div>
    Game finished !
    <br>
    You scored: {{ game.totalScore }}
    <br>
    <GButton @click="reloadPage">
      Start a new game
    </GButton>
  </div>
</template>
