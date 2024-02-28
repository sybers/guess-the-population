<script setup lang="ts">
import { reactive } from 'vue';
import { type GameSettings, useGameStore } from '~/stores/game';

import GLogo from '~/components/GLogo.vue';
import GSettingCard from '~/components/GSettingCard.vue';
import GButton from '~/components/GButton.vue';

const game = useGameStore();

const availableSettings = {
  rounds: [5, 10, 15],
  difficulty: ['easy', 'normal', 'hard'] as const,
};

const settings = reactive<GameSettings>({
  rounds: 5,
});

const startGame = () => game.start({ settings });
</script>

<template>
  <div>
    <GLogo class="mb-4 max-w-sm lg:max-w-lg" />
    <p class="mt-2 text-[var(--color-text-body)]">
      Can you guess the population of
      all the countries in the world? 😏
    </p>

    <div class="mt-6">
      <div class="text-2xl font-bold">
        Rounds
      </div>
      <div class="color-[var(--color-text-body)]">
        Number of countries you have to guess per game.
      </div>
      <div class="mt-4 flex gap-6">
        <GSettingCard
          v-for="round in availableSettings.rounds" :key="round" :active="settings.rounds === round"
          @click="settings.rounds = round"
        >
          {{ round }}
        </GSettingCard>
      </div>
    </div>
    <GButton class="mt-8 w-full" size="large" @click="startGame">
      Let's play!
    </GButton>
  </div>
</template>
