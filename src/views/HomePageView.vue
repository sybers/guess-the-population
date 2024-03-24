<script setup lang="ts">
import { reactive } from 'vue';
import { type GameSettings, useGameStore } from '~/stores/game';

import GLogo from '~/components/GLogo.vue';
import GSettingCard from '~/components/GSettingCard.vue';
import GButton from '~/components/GButton.vue';

const game = useGameStore();

const availableSettings = {
  rounds: [5, 10, 15],
};

const settings = reactive<GameSettings>({
  rounds: 5,
});

const startGame = () => game.start({ settings });
</script>

<template>
  <div class="relative flex flex-col justify-center text-text-heading">
    <GLogo class="mb-4 max-w-lg lg:max-w-xl" />
    <h1 class="mt-2 text-4xl font-600">
      Explore the World by Estimating Country Populations 🌍
    </h1>

    <div class="mt-8">
      <div class="text-2xl font-bold">
        Choose number of rounds
      </div>
      <div class="color-primary font-300 font-mono">
        (Number of countries you have to guess per game)
      </div>
      <div class="mt-4 flex gap-6">
        <GSettingCard
          v-for="rounds in availableSettings.rounds" :key="rounds" :active="settings.rounds === rounds"
          @click="settings.rounds = rounds"
        >
          {{ rounds }}
        </GSettingCard>
      </div>
    </div>
    <GButton class="mt-8 w-full" size="large" @click="startGame">
      Let's play!
    </GButton>
  </div>
</template>
