<script setup lang="ts">
import type { GameSettings } from '~/stores/game';

const game = useGameStore();

const availableSettings = {
  rounds: [5, 10, 15],
  difficulty: ['easy', 'normal', 'hard'] as const,
};

const settings = reactive<GameSettings>({
  rounds: 5,
  difficulty: 'normal',
});

const play = () => game.start({ settings });
</script>

<template>
  <div>
    <GLogo class="mb-4 max-w-sm lg:max-w-lg" />
    <p class="mt-2 text-[var(--color-text-body)]">
      Can you guess the population of
      all the countries in the world? 😏
    </p>

    <div class="mt-6">
      <div class="font-bold text-2xl">
        Rounds
      </div>
      <div class="color-[var(--color-text-body)]">
        Number of countries you have to guess per game.
      </div>
      <div class="mt-4 flex gap-6">
        <GSettingCard v-for="round in availableSettings.rounds" :key="round" :active="settings.rounds === round" @click="settings.rounds = round">
          {{ round }}
        </GSettingCard>
      </div>
    </div>

    <div class="mt-4">
      <div class="font-bold text-2xl">
        Difficulty
      </div>
      <div class="color-[var(--color-text-body)]">
        How close you have to be to the correct answer.
      </div>
      <div class="mt-4 flex gap-6">
        <GSettingCard v-for="difficulty in availableSettings.difficulty" :key="difficulty" :active="settings.difficulty === difficulty" @click="settings.difficulty = difficulty">
          {{ difficulty }}
        </GSettingCard>
      </div>
    </div>
    <GButton class="mt-8 w-full" size="large" @click="play">
      Start game
    </GButton>
  </div>
</template>
