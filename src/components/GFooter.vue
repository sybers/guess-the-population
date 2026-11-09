<script setup lang="ts">
import { GITHUB_URL, KOFI_URL, WEBSITE_URL } from '~/lib/social-links';
import GIconKoFi from './GIconKoFi.vue';
import GModal from './GModal.vue';
import GSocialLinks from './GSocialLinks.vue';
</script>

<template>
  <nav class="flex items-center justify-center gap-3 text-caption text-text-body">
    <GModal title="About">
      <template #trigger>
        About
      </template>
      <p>
        Hey, I’m <b class="text-text-heading">Stanyslas Bres</b>, a web and mobile developer based in France. I made this small game in my spare time to learn the population of the world’s countries. Hope you enjoy it too!
      </p>
      <p class="mt-2">
        If you would like to work with me, check out <a :href="WEBSITE_URL" target="_blank" rel="noopener noreferrer" class="text-text-heading underline underline-offset-4">my website</a> and say hello.
      </p>
      <p class="mt-4 text-caption">
        Population: United Nations, <a href="https://population.un.org/wpp/" target="_blank" rel="noopener noreferrer" class="text-text-heading underline underline-offset-4">World Population Prospects 2024</a> (CC BY 3.0 IGO), 1 July estimates and projections. Flags: <a href="https://commons.wikimedia.org/" target="_blank" rel="noopener noreferrer" class="text-text-heading underline underline-offset-4">Wikimedia Commons</a> via Wikidata. Map: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer" class="text-text-heading underline underline-offset-4">Natural Earth</a>.
      </p>
      <GSocialLinks class="mt-6" />
    </GModal>
    <span aria-hidden="true">·</span>
    <a :href="KOFI_URL" target="_blank" rel="noopener noreferrer" class="flex items-center gap-1 hover:text-text-heading">
      <GIconKoFi class="h-4 w-4" /> Ko-fi
    </a>
    <span aria-hidden="true">·</span>
    <a :href="GITHUB_URL" target="_blank" rel="noopener noreferrer" class="hover:text-text-heading">GitHub</a>
  </nav>
</template>
