<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps({
  type: {
    type: String,
    default: 'primary',
    validator: (type: string) => ['primary', 'secondary', 'danger'].includes(type),
  },
  size: {
    type: String,
    default: 'medium',
    validator: (size: string) => ['small', 'medium', 'large'].includes(size),
  },
});

const typeClasses = computed(() => {
  return {
    'g-button--primary': props.type === 'primary',
    'g-button--secondary': props.type === 'secondary',
    'g-button--destructive': props.type === 'danger',
    'g-button--small': props.size === 'small',
    'g-button--medium': props.size === 'medium',
    'g-button--large': props.size === 'large',
  };
});

const sizeClasses = computed(() => {
  return {
    'text-xs px-3 py-2': props.size === 'small',
    'g-button--medium': props.size === 'medium',
    'g-button--large': props.size === 'large',
  };
});
</script>

<template>
  <button class="g-button" :class="[typeClasses, sizeClasses]" v-bind="$attrs">
    <slot />
  </button>
</template>

<style scoped lang="scss">
.g-button {
  position: relative;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;

  &:disabled {
    pointer-events: none;
  }

  &--primary {
    color: var(--color-text-heading);
    background-color: var(--color-primary);

    &:active {
      transform: none;
    }

    &:disabled {
      background-color: gray;
      color: lightgray;
    }
  }

  &--secondary {
    color: var(--color-primary);
    background-color: var(--color-bg);
    border: 2px solid var(--color-primary);

    &:active {
      transform: none;
    }

    &:disabled {
      border-color: gray;
      color: gray;
    }
  }

  &--destructive {
    background-color: var(--color-danger);

    &:hover {
      box-shadow: 2px 2px 0 var(--color-danger-darker);
    }

    &:active {
      box-shadow: inset 2px 2px 0px var(--color-danger-darker);
    }

    &:disabled {
      background-color: gray;
      color: lightgray;
    }
  }

  &--medium {
    font-size: 16px;
    padding: 12px 16px;
  }

  &--large {
    font-size: 20px;
    padding: 14px 24px;
  }
}
</style>
