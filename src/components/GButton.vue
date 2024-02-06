<script setup lang="ts">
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
</script>

<template>
  <button class="g-button" :class="[`g-button--${props.type}`, `g-button--${props.size}`]" v-bind="$attrs">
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

    &:hover {
      box-shadow: 2px 2px 0 var(--color-primary-darker);
      transform: translate(-2px, -2px);
    }

    &:active {
      box-shadow: inset 2px 2px 0 var(--color-primary-darker);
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

    &:hover {
      box-shadow: 2px 2px 0 var(--color-primary-darker);
      transform: translate(-2px, -2px);
    }

    &:active {
      box-shadow: inset 2px 2px 0 var(--color-primary-darker);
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
      transform: translate(-2px, -2px);
    }

    &:active {
      box-shadow: inset 2px 2px 0px var(--color-danger-darker);
      transform: none;
    }

    &:disabled {
      background-color: gray;
      color: lightgray;
    }
  }

  &--small {
    font-size: 12px;
    padding: 6px 12px;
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
