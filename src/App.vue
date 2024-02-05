<script setup lang="ts">
import type { Component } from 'vue';
import { computed } from 'vue';
import { useHead } from '@vueuse/head';
import { useGameStore } from "~/stores/game";
import HomePageView from './views/HomePageView.vue';
import GamePlayingView from './views/GamePlayingView.vue';
import GameFinishedView from './views/GameFinishedView.vue';
import GGameStats from './components/GGameStats.vue';
import type { GameState } from './stores/game';
import GGlobe from '~/components/GGlobe.vue';
import GFooter from '~/components/GFooter.vue';

import { isDark, preferredDark } from '~/composables/dark';

const game = useGameStore();
const gameStateComponent = computed(() => {
  const components: Record<GameState, Component> = {
    not_started: HomePageView,
    playing: GamePlayingView,
    finished: GameFinishedView,
  };

  return components[game.state];
});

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
  <main class="h-full relative flex flex-row text-gray-700 dark:text-gray-200">
    <div class="relative hidden md:block md:w-1/2">
      <ClientOnly>
        <GGlobe class="absolute w-screen h-screen inset-0 translate-x-[-30%] -z-1" />
      </ClientOnly>
    </div>

    <div class="md:w-1/2 flex grow flex-col p-12">
      <Component :is="gameStateComponent" class="w-full grow" />
      <GGameStats v-if="game.state === 'playing'" class="w-full mt-6" />
    </div>
    <GFooter v-if="game.state === 'not_started'" />
  </main>
</template>
