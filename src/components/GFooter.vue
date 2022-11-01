<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import GIconExternalLink from './GIconExternalLink.vue';

import GModal from './GModal.vue';

const { availableLocales, locale } = useI18n();

const toggleLocales = () => {
  // change to some real logic
  const locales = availableLocales;
  locale.value = locales[(locales.indexOf(locale.value) + 1) % locales.length];
};
</script>

<template>
  <nav class="g-footer">
    <GModal>
      About

      <template #modal>
        <div class="max-w-lg text-base text-[var(--color-text-body)]">
          <h2 class="text-2xl font-bold text-white">
            About
          </h2>
          <p class="mt-4">
            Hey, I’m <b class="text-white">Stanyslas Bres</b>, a Freelance web and mobile developer based in France. I made this small game on my spare time to learn world countries population! Hope you’ll enjoy it too 😊
          </p>
          <p class="mt-2">
            If you would like to work with me, check out my website and say hello! I’m always happy to discuss about web, music, video games, etc
          </p>
          <div class="mt-4 text-lg flex justify-end gap-6">
            <a href="#" class="about-link hover:text-white"><span>github</span><GIconExternalLink /></a>
            <a href="#" class="about-link hover:text-white"><span>website</span><GIconExternalLink /></a>
          </div>
        </div>
      </template>
    </GModal>
  </nav>
</template>

<style scoped lang="scss">
.g-footer {
  position: fixed;
  bottom: 1rem;
  right: 2rem;

  font-size: 1.25rem;
  line-height: 1.75rem;

  @media (min-width: 1024px) {
    right: unset;
    left: 2rem;
  }
}

.about-link {
  display: flex;
  align-items: center;
  font-variant: small-caps;
  gap: 8px;
}
</style>
