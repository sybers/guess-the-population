<script setup lang="ts">
import type { Component } from 'vue';
import GIconExternalLink from './GIconExternalLink.vue';
import GIconKoFi from './GIconKoFi.vue';
import GModal from './GModal.vue';

const kofiUrl = 'https://ko-fi.com/sybers';

interface FooterLink { href: string; text: string; icon?: Component }

const footerLinks: FooterLink[] = [
  {
    href: kofiUrl,
    text: 'ko-fi',
    icon: GIconKoFi,
  },
  {
    href: 'https://github.com/sybers',
    text: 'github',
  },
  {
    href: 'https://stanyslasbres.fr/',
    text: 'website',
  },
];
</script>

<template>
  <a
    :href="kofiUrl"
    target="_blank"
    rel="noopener noreferrer nofollow"
    class="fixed bottom-4 right-8 flex items-center gap-2 text-xl text-text-body hover:text-text-heading"
    style="font-variant: small-caps"
  >
    <GIconKoFi class="shrink-0" />
    <span>Ko-fi</span>
  </a>
  <nav class="fixed bottom-4 left-8 text-xl">
    <GModal>
      About me

      <template #modal>
        <div class="max-w-lg text-base text-text-body">
          <h2 class="text-2xl text-text-heading font-bold">
            About
          </h2>
          <p class="mt-4">
            Hey, I’m <b class="text-text-heading">Stanyslas Bres</b>, a Web and Mobile developer based in France. I made this small game on my spare time to learn world countries population! Hope you’ll enjoy it too 😊
          </p>
          <p class="mt-2">
            If you would like to work with me, check out my website and say hello! I’m always happy to discuss about web, music, video games, etc
          </p>
          <div class="mt-4 flex justify-end gap-6 text-lg">
            <a
              v-for="footerLink in footerLinks"
              :key="footerLink.href"
              :href="footerLink.href"
              target="_blank"
              rel="noopener noreferrer nofollow"
              class="about-link flex items-center gap-2 hover:text-text-heading"
              style="font-variant: small-caps"
            >
              <component :is="footerLink.icon" v-if="footerLink.icon" class="shrink-0" />
              <span>{{ footerLink.text }}</span><GIconExternalLink />
            </a>
          </div>
        </div>
      </template>
    </GModal>
  </nav>
</template>
