<script setup lang="ts">
import GModal from './GModal.vue';
import GIconExternalLink from './GIconExternalLink.vue';
</script>

<template>
  <nav class="g-footer">
    <GModal>
      About me

      <template #modal>
        <div class="max-w-lg text-base text-[var(--color-text-body)]">
          <h2 class="text-2xl text-white font-bold">
            About
          </h2>
          <p class="mt-4">
            Hey, I’m <b class="text-white">Stanyslas Bres</b>, a Web and Mobile developer based in France. I made this small game on my spare time to learn world countries population! Hope you’ll enjoy it too 😊
          </p>
          <p class="mt-2">
            If you would like to work with me, check out my website and say hello! I’m always happy to discuss about web, music, video games, etc
          </p>
          <div class="mt-4 flex justify-end gap-6 text-lg">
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
  left: 2rem;

  font-size: 1.25rem;
  line-height: 1.75rem;
}

.about-link {
  display: flex;
  align-items: center;
  font-variant: small-caps;
  gap: 8px;
}
</style>
