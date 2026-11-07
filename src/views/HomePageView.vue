<script setup lang="ts">
import { ref } from 'vue';
import GButton from '~/components/GButton.vue';
import GLogo from '~/components/GLogo.vue';
import GSegmentedControl from '~/components/GSegmentedControl.vue';
import { useGameStore } from '~/stores/game';

const game = useGameStore();

const roundOptions = [5, 10, 15].map(rounds => ({ value: rounds, label: String(rounds) }));
const rounds = ref(10);

const startGame = () => game.start({ settings: { rounds: rounds.value } });
</script>

<template>
  <div class="flex flex-col">
    <GLogo class="w-full" />
    <p class="mt-6 text-lead text-text-body">
      Guess the population of every country on Earth.
    </p>

    <GSegmentedControl v-model="rounds" class="mt-8" label="Rounds" :options="roundOptions" />

    <GButton class="mt-8 w-full" @click="startGame">
      Let's play
    </GButton>
  </div>
</template>
