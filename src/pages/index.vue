<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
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
  <div class="text-center">
    <h1 class="text-2xl">
      Guess the population
    </h1>
    <div>
      <div>Rounds</div>
      <div>Number of countries you have to guess per game.</div>
      <div class="flex gap-6">
        <GSettingCard v-for="round in roundsSetting" :key="round" :active="selectedRound === round" @click="selectedRound = round">
          {{ round }}
        </GSettingCard>
      </div>
    </div>
    <div>
      <div>Difficulty</div>
      <div>How close you have to be to the correct answer.</div>
      <div class="flex gap-6">
        <GSettingCard v-for="difficulty in difficultiesSetting" :key="difficulty" :active="selectedDifficulty === difficulty" @click="selectedDifficulty = difficulty">
          {{ difficulty }}
        </GSettingCard>
      </div>
    </div>
    <GButton @click="play">
      Start game
    </GButton>
  </div>
</template>
