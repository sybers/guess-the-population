<script setup lang="ts">
const props = defineProps({
  active: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <div
    class="h-[80px] flex grow cursor-pointer flex-col items-center justify-center gap-1 border-2 rounded-3 px-2 py-2 text-center font-900 transition-opacity duration-300 lg:(h-[120px] lg:text-xl)"
    :class="[props.active ? 'text-bg bg-primary border-transparent' : 'border-color-primary']"
  >
    <slot />
  </div>
</template>
