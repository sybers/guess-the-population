<script setup lang="ts">
import { useGameStore } from '~/store/game';
import GButton from '~/components/GButton.vue';

const game = useGameStore();

const reloadPage = () => window.location.reload();
</script>

<template>
  <div>
    Game finished !
    <br>
    You scored: {{ game.history.totalScore }}
    <br>
    <GButton @click="reloadPage">
      Start a new game
    </GButton>
  </div>
</template>
