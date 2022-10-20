<script setup lang="ts">
import { useI18n } from 'vue-i18n';

const { t, availableLocales, locale } = useI18n();

const toggleLocales = () => {
  // change to some real logic
  const locales = availableLocales;
  locale.value = locales[(locales.indexOf(locale.value) + 1) % locales.length];
};
</script>

<template>
  <nav text-xl mt-6>
    <RouterLink class="icon-btn mx-2" to="/about" :title="t('button.home')">
      About
    </RouterLink>
  </nav>
</template>
