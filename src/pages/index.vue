<script setup lang="ts">
import { useRouter } from 'vue-router';

const router = useRouter();
const play = () => router.push('/play');
</script>

<template>
  <div class="text-center">
    <h1 class="text-2xl">
      Guess the population
    </h1>
    <button
      class="btn m-3 text-sm"
      @click="play"
    >
      Start new game
    </button>
  </div>
</template>
