<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core';
import { ref, useId } from 'vue';

defineProps<{
  title: string;
}>();

const isOpen = ref(false);
const titleId = useId();

onKeyStroke('Escape', () => {
  isOpen.value = false;
}, { eventName: 'keydown' });
</script>

<template>
  <button type="button" class="cursor-pointer hover:text-text-heading" @click="isOpen = true">
    <slot name="trigger" />
  </button>

  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-1000 flex items-center justify-center bg-black/65 p-4"
      @click="isOpen = false"
    >
      <div
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        class="g-block max-w-lg w-full p-6 md:p-8"
        @click.stop
      >
        <h2 :id="titleId" class="text-display-l text-text-heading g-display">
          {{ title }}
        </h2>
        <div class="mt-4 text-copy text-text-body">
          <slot />
        </div>
        <button type="button" class="mt-6 text-caption text-text-body underline underline-offset-4 hover:text-text-heading" @click="isOpen = false">
          Close
        </button>
      </div>
    </div>
  </Teleport>
</template>
