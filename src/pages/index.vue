<script setup lang="ts">
const router = useRouter()
const play = () => router.push('/play')
</script>

<template>
  <div>
    <div>
      <h1 text-2xl>
        Guess the population
      </h1>
      <button
        btn m-3 text-sm
        @click="play"
      >
        Start new game
      </button>
    </div>
  </div>
</template>

<route lang="yaml">
meta:
  layout: home
</route>
