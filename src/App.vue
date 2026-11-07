<script setup lang="ts">
import type { Component } from 'vue';
import type { GameState } from './stores/game';
import { useHead } from '@vueuse/head';
import { computed, ref } from 'vue';
import GFooter from '~/components/GFooter.vue';
import GGlobe from '~/components/GGlobe.vue';
import GPanel from '~/components/GPanel.vue';
import { useGameStore } from '~/stores/game';
import GGameStats from './components/GGameStats.vue';
import GameFinishedView from './views/GameFinishedView.vue';
import GamePlayingView from './views/GamePlayingView.vue';
import HomePageView from './views/HomePageView.vue';

const game = useGameStore();
const gameStateComponent = computed(() => {
  const components: Record<GameState, Component> = {
    not_started: HomePageView,
    playing: GamePlayingView,
    finished: GameFinishedView,
  };

  return components[game.state];
});

const stage = ref<HTMLElement | null>(null);

useHead({
  title: 'Guess the population',
  meta: [
    { name: 'description', content: 'Can you guess the population of all the countries in the world? 😏' },
    {
      name: 'theme-color',
      content: '#220d47',
    },
  ],
});
</script>

<template>
  <main class="app relative h-full w-full overflow-hidden bg-bg font-sans">
    <ClientOnly>
      <GGlobe class="absolute inset-0" :focus="stage" />
    </ClientOnly>

    <div class="shell">
      <div ref="stage" class="stage" />

      <ClientOnly>
        <div class="panel-column">
          <GGameStats v-if="game.state === 'playing'" class="w-full" />
          <GPanel class="panel">
            <Component :is="gameStateComponent" />
          </GPanel>
        </div>
      </ClientOnly>
    </div>

    <GFooter />
  </main>
</template>

<style scoped>
.shell {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  pointer-events: none;
}

.stage {
  flex: 0 0 auto;
  height: clamp(200px, 36vh, 420px);
}

.panel-column {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: flex-end;
  min-height: 0;
  padding: 0 16px 16px;
}

.panel {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 560px;
  min-height: 0;
  margin-inline: auto;
  overflow-y: auto;
  pointer-events: auto;
}

@media (min-width: 1024px) and (orientation: landscape) {
  .shell {
    flex-direction: row;
  }

  .stage {
    flex: 1;
    height: auto;
  }

  .panel-column {
    flex: 0 0 auto;
    justify-content: center;
    width: calc(440px + 48px);
    padding: 48px 48px 48px 0;
  }
}
</style>
