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
  <GTwoPanes>
    <template #left>
      <GLogo class="mb-4 max-w-sm lg:max-w-lg lg:ml-auto lg:mr-0" />
      <p class="max-w-xs text-[var(--color-text-body)] lg:ml-auto lg:mr-0 lg:text-right">
        Can you guess the population of
        all the countries in the world? 😏
      </p>
    </template>
    <template #right>
      <div>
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
      <GButton class="mt-8" @click="play">
        Start game
      </GButton>
    </template>
  </GTwoPanes>
</template>
