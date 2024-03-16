<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(defineProps<{
  type: 'primary' | 'secondary' | 'danger';
  size: 'small' | 'medium' | 'large';

}>(), {
  type: 'primary',
  size: 'medium',
});

const typeClasses = computed(() => {
  return {
    'color-text-heading bg-primary disabled:(bg-gray text-light)': props.type === 'primary',
    'text-primary bg-bg border-primary border-2 disabled:(border-gray text-gray)': props.type === 'secondary',
    'bg-danger disabled:(bg-gray text-light)': props.type === 'danger',
  };
});

const sizeClasses = computed(() => {
  return {
    'text-xs px-3 py-2': props.size === 'small',
    'px-3 py-4': props.size === 'medium',
    'text-lg px-4 py-6': props.size === 'large',
  };
});
</script>

<template>
  <button class="relative cursor-pointer rounded-md font-bold disabled:pointer-events-none" :class="[typeClasses, sizeClasses]" v-bind="$attrs">
    <slot />
  </button>
</template>
