<script setup lang="ts">
useHead({
  title: 'Guess the population',
  meta: [
    { name: 'description', content: 'Are you able to guess the country population?' },
    {
      name: 'theme-color',
      content: computed(() => isDark.value ? '#00aba9' : '#ffffff'),
    },
  ],
  link: [
    {
      rel: 'icon',
      type: 'image/svg+xml',
      href: computed(() => preferredDark.value ? '/favicon-dark.svg' : '/favicon.svg'),
    },
  ],
});
</script>

<template>
  <RouterView />
</template>
