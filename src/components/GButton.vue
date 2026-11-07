<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'primary' | 'secondary' | 'link';
  size?: 'default' | 'small';
}>(), {
  variant: 'primary',
  size: 'default',
});
</script>

<template>
  <button
    class="g-button cursor-pointer font-bold"
    :class="[`g-button--${variant}`, `g-button--${size}`, { 'g-block': variant !== 'link' }]"
  >
    <slot />
  </button>
</template>

<style scoped>
.g-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5em;
  transition: transform 80ms ease-out;
}

.g-button:focus-visible {
  outline: 2px solid var(--color-text-heading);
  outline-offset: 4px;
}

.g-button--default {
  min-height: 3.5rem;
  padding: 0 1.5rem;
  font-size: 1.125rem;
}

.g-button--small {
  min-height: 2.5rem;
  padding: 0 1rem;
  font-size: 0.8125rem;
}

.g-button--primary,
.g-button--secondary {
  --block-cut: var(--cut-small);
  --block-shadow: 4px;
}

.g-button--primary {
  --block-fill: var(--color-primary);
  color: var(--color-on-primary);
}

.g-button--secondary {
  --block-fill: var(--color-bg-muted);
  color: var(--color-primary);
}

.g-button--primary:active:not(:disabled),
.g-button--secondary:active:not(:disabled) {
  --block-shadow: 1px;
  transform: translate(3px, 3px);
}

.g-button--primary:disabled {
  background: none;
  filter: none;
  outline: 2px dashed var(--color-primary);
  outline-offset: -2px;
  color: color-mix(in srgb, var(--color-primary) 60%, transparent);
  cursor: default;
}

.g-button--link {
  min-height: auto;
  padding: 0;
  color: var(--color-text-body);
  text-decoration: underline;
  text-underline-offset: 0.25em;
}

.g-button--link:hover {
  color: var(--color-text-heading);
}
</style>
