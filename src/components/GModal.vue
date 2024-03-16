<script setup lang="ts">
import { onKeyStroke, useToggle } from '@vueuse/core';

const [isVisible, toggleVisible] = useToggle(false);

onKeyStroke('Escape', () => {
  if (!isVisible.value)
    return;

  isVisible.value = false;
}, { eventName: 'keydown' });
</script>

<template>
  <div class="inline-block">
    <span class="cursor-pointer" @click="() => toggleVisible()">
      <slot />
    </span>

    <div class="fixed inset-0 z-1000 items-center justify-center bg-black bg-opacity-65" :class="{ hidden: !isVisible, flex: isVisible }" @click="toggleVisible(false)">
      <div class="rounded-3 bg-bg-muted px-4 py-6" @click.stop>
        <slot name="modal" />
      </div>
    </div>
  </div>
</template>
