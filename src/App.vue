<script setup lang="ts">
import type { Component } from 'vue';
import { computed } from 'vue';
import { useHead } from '@vueuse/head';
import HomePageView from './views/HomePageView.vue';
import GamePlayingView from './views/GamePlayingView.vue';
import GameFinishedView from './views/GameFinishedView.vue';
import GGameStats from './components/GGameStats.vue';
import type { GameState } from './stores/game';
import { useGameStore } from '~/stores/game';
import GGlobe from '~/components/GGlobe.vue';
import GFooter from '~/components/GFooter.vue';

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
      content: '#5278FF',
    },
  ],
});
</script>

<template>
  <main class="relative h-full w-full flex flex-row font-(500 sans)">
    <div class="relative hidden overflow-hidden lg:block lg:w-1/2">
      <ClientOnly>
        <GGlobe class="absolute inset-0 h-full w-full bg-bg" />
      </ClientOnly>
    </div>

    <ClientOnly>
      <div class="relative max-w-full flex flex-1 grow flex-col md:w-1/2">
        <div class="g-app-clip-border absolute hidden h-full w-[40px] bg-bg-muted -left-[38px] lg:block" />

        <GGameStats v-if="game.state === 'playing'" class="w-full" />
        <Component :is="gameStateComponent" class="w-full grow overflow-auto p-8 md:p-12" />
      </div>
    </ClientOnly>

    <GFooter v-if="game.state === 'not_started'" />
  </main>
</template>

<style lang="scss" scoped>
.g-app-clip-border {
  clip-path: polygon(100% 0, 100% 100%, 0% 100%);
}
</style>
