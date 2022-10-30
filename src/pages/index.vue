<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import GTwoPanes from '~/components/GTwoPanes.vue';
import GLogo from '~/components/GLogo.vue';
import GButton from '~/components/GButton.vue';
import GSettingCard from '~/components/GSettingCard.vue';

const router = useRouter();
const play = () => router.push('/play');

const roundsSetting = ref([5, 10, 15]);
const selectedRound = ref(5);
const difficultiesSetting = ref(['easy', 'medium', 'hard']);
const selectedDifficulty = ref('medium');
</script>

<template>
  <GTwoPanes>
    <template #left>
      <GLogo class="mb-4 ml-auto mr-0" />
      <p class="max-w-xs text-[var(--color-text-body)] ml-auto mr-0">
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
          <GSettingCard v-for="round in roundsSetting" :key="round" :active="selectedRound === round" @click="selectedRound = round">
            {{ round }}
          </GSettingCard>
        </div>
      </div>
      <div class="mt-8">
        <div class="font-bold text-2xl">
          Difficulty
        </div>
        <div class="color-[var(--color-text-body)]">
          How close you have to be to the correct answer.
        </div>
        <div class="mt-4 flex gap-6">
          <GSettingCard v-for="difficulty in difficultiesSetting" :key="difficulty" :active="selectedDifficulty === difficulty" @click="selectedDifficulty = difficulty">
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
