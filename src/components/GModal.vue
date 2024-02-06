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
  <div class="g-modal" :class="{ 'g-modal--visible': isVisible }">
    <span class="g-modal__trigger" @click="() => toggleVisible()">
      <slot />
    </span>

    <div class="g-modal__backdrop" @click="toggleVisible(false)">
      <div class="g-modal__content" @click.stop>
        <slot name="modal" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.g-modal {
  display: inline-block;

  &__trigger {
    cursor: pointer;
  }

  &--visible {
    .g-modal__backdrop {
      display: flex;
    }
  }

  &__backdrop {
    z-index: 1000;
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    display: none;
    align-items: center;
    justify-content: center;
    background-color: rgba(0, 0, 0, 0.65);
  }

  &__content {
    background-color: var(--color-bg-muted);
    padding: 16px 24px;
    border-radius: 12px;
  }
}
</style>
