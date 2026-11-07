<script setup lang="ts">
import { GITHUB_URL, KOFI_URL, WEBSITE_URL } from '~/lib/social-links';
import GIconExternalLink from './GIconExternalLink.vue';
import GIconKoFi from './GIconKoFi.vue';
</script>

<template>
  <div class="flex flex-wrap items-center gap-x-5 gap-y-3">
    <a
      :href="KOFI_URL"
      target="_blank"
      rel="noopener noreferrer"
      class="g-block kofi inline-flex items-center gap-2 px-4 py-2 text-copy font-bold"
    >
      <GIconKoFi class="h-5 w-5" /> Support me on Ko-fi
    </a>
    <a :href="GITHUB_URL" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-caption text-text-body hover:text-text-heading">
      GitHub <GIconExternalLink class="h-3.5 w-3.5" />
    </a>
    <a :href="WEBSITE_URL" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-caption text-text-body hover:text-text-heading">
      Website <GIconExternalLink class="h-3.5 w-3.5" />
    </a>
  </div>
</template>

<style scoped>
.kofi {
  --block-fill: var(--color-bg-muted);
  --block-cut: var(--cut-small);
  --block-shadow: 4px;
  color: var(--color-primary);
}
</style>
