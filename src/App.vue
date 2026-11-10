<script setup lang="ts">
import type { Component } from 'vue';
import type { GameState } from './stores/game';
import { useHead } from '@vueuse/head';
import { computed, onMounted, ref } from 'vue';
import GFooter from '~/components/GFooter.vue';
import GGlobe from '~/components/GGlobe.vue';
import GHud from '~/components/GHud.vue';
import GPanel from '~/components/GPanel.vue';
import { MAX_FLAG_OVERHANG } from '~/lib/flag-placement';
import { useGameStore } from '~/stores/game';
import GameFinishedView from './views/GameFinishedView.vue';
import GamePlayingView from './views/GamePlayingView.vue';
import HomePageView from './views/HomePageView.vue';

const game = useGameStore();
onMounted(() => game.selectYear(game.year));
const gameStateComponent = computed(() => {
  const components: Record<GameState, Component> = {
    not_started: HomePageView,
    playing: GamePlayingView,
    finished: GameFinishedView,
  };

  return components[game.state];
});

const stage = ref<HTMLElement | null>(null);
const panel = ref<InstanceType<typeof GPanel> | null>(null);
const flagAnchor = computed(() => game.state === 'playing' ? (panel.value?.$el as HTMLElement | undefined) ?? null : null);

const SITE_URL = 'https://guess-the-population.vercel.app/';
const TITLE = 'Guess the population';
const DESCRIPTION = 'Can you guess the population of all the countries in the world? 😏';
const OG_IMAGE = `${SITE_URL}og-image.jpg`;

useHead({
  title: TITLE,
  meta: [
    { name: 'description', content: DESCRIPTION },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: SITE_URL },
    { property: 'og:title', content: TITLE },
    { property: 'og:description', content: DESCRIPTION },
    { property: 'og:image', content: OG_IMAGE },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: 'Guess the population: a yellow question-mark flag planted in the Atlantic on a 3D globe, next to a population ruler waiting for your guess.' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:image', content: OG_IMAGE },
    {
      name: 'theme-color',
      content: '#220d47',
    },
  ],
});
</script>

<template>
  <main class="app relative h-full w-full overflow-hidden bg-bg font-sans" :style="{ '--flag-overhang': `${MAX_FLAG_OVERHANG}px` }">
    <ClientOnly>
      <GGlobe class="absolute inset-0" :focus="stage" :flag-anchor="flagAnchor" />
    </ClientOnly>

    <div class="shell" :class="{ 'is-finished': game.state === 'finished' }">
      <div ref="stage" class="stage" />

      <ClientOnly>
        <GHud v-if="game.state === 'playing'" class="hud" />
        <div class="panel-column" :class="{ 'has-flag': game.state === 'playing' }">
          <GPanel ref="panel" class="panel">
            <Component :is="gameStateComponent" />
          </GPanel>
          <GFooter v-if="game.state === 'not_started'" class="footer" />
        </div>
      </ClientOnly>
    </div>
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

.hud {
  position: absolute;
  inset: 0 0 auto;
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

.shell.is-finished .stage {
  flex: 1;
  height: auto;
  min-height: 0;
}

.shell.is-finished .panel-column {
  flex: 0 0 auto;
}

.shell.is-finished .panel {
  height: 80dvh;
  max-height: 100%;
}

.footer {
  margin-top: 16px;
  pointer-events: auto;
}

.panel {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 560px;
  min-height: 0;
  margin-inline: auto;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--color-bg-muted) transparent;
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

  .panel-column.has-flag {
    padding-top: calc(var(--flag-overhang) + 24px);
  }
}
</style>
