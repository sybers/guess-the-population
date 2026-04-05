<script setup lang="ts">
import type { GameSettings } from '~/stores/game';

import { reactive } from 'vue';
import GButton from '~/components/GButton.vue';
import GLogo from '~/components/GLogo.vue';
import GSettingCard from '~/components/GSettingCard.vue';
import { useGameStore } from '~/stores/game';

const game = useGameStore();

const lengthOptions = [
  { label: 'Short', rounds: 5 },
  { label: 'Regular', rounds: 10 },
  { label: 'Long', rounds: 15 },
] as const;

const settings = reactive<GameSettings>({
  rounds: 10,
});

const startGame = () => game.start({ settings });
</script>

<template>
  <div class="relative flex flex-col justify-center text-text-heading">
    <GLogo class="mb-4 max-w-lg lg:max-w-xl" />
    <h1 class="mt-2 text-2xl font-600 lg:text-4xl">
      Explore the World by Estimating Country Populations 🌍
    </h1>

    <div class="mt-8">
      <div class="text-xl font-bold lg:text-2xl">
        Choose game length
      </div>
      <div class="text-sm color-primary font-300 font-mono">
        One round, one country — pick how long you want to play
      </div>
      <div class="mt-4 flex gap-6">
        <GSettingCard
          v-for="opt in lengthOptions"
          :key="opt.rounds"
          :active="settings.rounds === opt.rounds"
          @click="settings.rounds = opt.rounds"
        >
          <span>{{ opt.label }}</span>
          <span
            class="text-xs font-normal opacity-85 lg:text-sm"
            :class="settings.rounds === opt.rounds ? 'text-bg/90' : 'color-primary font-300'"
          >
            {{ opt.rounds }} rounds
          </span>
        </GSettingCard>
      </div>
    </div>
    <GButton class="mt-8 w-full" size="large" @click="startGame">
      Let's play!
    </GButton>
  </div>
</template>
