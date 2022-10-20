<script setup lang="ts">
import GFooter from '~/components/GFooter.vue';
</script>

<template>
  <main class="h-full relative flex flex-col p-4 text-gray-700 dark:text-gray-200">
    <div class="grow">
      <RouterView />
    </div>
    <GFooter />
  </main>
</template>
