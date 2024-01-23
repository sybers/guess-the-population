<script setup lang="ts">
import GIconExternalLink from './GIconExternalLink.vue';

import GModal from './GModal.vue';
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
            Hey, I’m <b class="text-white">Stanyslas Bres</b>, a Web and Mobile developer based in France. I made this small game on my spare time to learn world countries population! Hope you’ll enjoy it too 😊
          </p>
          <p class="mt-2">
            If you would like to work with me, check out my website and say hello! I’m always happy to discuss about web, music, video games, etc
          </p>
          <div class="mt-4 text-lg flex justify-end gap-6">
            <a href="https://github.com/sybers" target="_blank" rel="noopener noreferrer nofollow" class="about-link hover:text-white"><span>github</span><GIconExternalLink /></a>
            <a href="https://stanyslasbres.fr/" target="_blank" rel="noopener noreferrer nofollow" class="about-link hover:text-white"><span>website</span><GIconExternalLink /></a>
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
