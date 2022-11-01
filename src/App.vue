<script setup lang="ts">
import { computed } from 'vue';
import { useHead } from '@vueuse/head';
import HomePageView from './views/HomePageView.vue';
import GamePlayingView from './views/GamePlayingView.vue';
import GameFinishedView from './views/GameFinishedView.vue';
import GGameStats from './components/GGameStats.vue';
import GFooter from '~/components/GFooter.vue';
import { isDark, preferredDark } from '~/composables/dark';
import { GameState, useGameStore } from '~/store/game';

const game = useGameStore();
const gameStateComponent = computed(() => ({
  [GameState.NotStarted]: HomePageView,
  [GameState.Playing]: GamePlayingView,
  [GameState.Finished]: GameFinishedView,
}[game.state]));

useHead({
  title: 'Guess the population',
  meta: [
    { name: 'description', content: 'Can you guess the population of all the countries in the world? 😏' },
    {
      name: 'theme-color',
      content: computed(() => isDark.value ? '#5278FF' : '#5278FF'),
    },
  ],
  link: [
    {
      rel: 'icon',
      type: 'image/svg+xml',
      href: computed(() => preferredDark.value ? '/favicon-dark.svg' : '/favicon.svg'),
    },
  ],
});
</script>

<template>
  <main class="h-full relative flex flex-col p-6 lg:p-4 text-gray-700 dark:text-gray-200">
    <div class="flex grow">
      <component :is="gameStateComponent" class="w-full" />
    </div>
    <div class="flex justify-center">
      <GGameStats v-if="game.state === GameState.Playing" />
    </div>
    <GFooter v-if="game.state === GameState.NotStarted" />
  </main>
</template>
