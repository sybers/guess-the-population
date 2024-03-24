<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  filled?: boolean;
}>();

const filledClasses = computed(() => {
  return {
    'bg-primary color-bg': props.filled,
    'color-primary': !props.filled,
  };
});
</script>

<template>
  <span
    class="block grow border-2 border-primary rounded-3 px-4 py-2 text-center text-2xl font-900 lg:(px-9 py-3 text-4xl)"
    :class="[filledClasses]"
    style="letter-spacing: 0.05em"
  ><slot /></span>
</template>
