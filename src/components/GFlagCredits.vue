<script setup lang="ts">
import credits from '~/assets/flag-credits.json';
</script>

<template>
  <ul class="flex flex-col gap-1">
    <li v-for="credit in credits" :key="credit.file">
      <a :href="credit.page" target="_blank" rel="noopener noreferrer" class="text-text-heading underline underline-offset-4">{{ credit.file }}</a>
      <template v-if="credit.artist">
        — {{ credit.artist }}
      </template>
      ({{ credit.license }})
    </li>
  </ul>
</template>
