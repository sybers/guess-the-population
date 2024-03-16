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
    class="h-[80px] flex grow cursor-pointer items-center justify-center border-2 rounded-3 font-900 transition-opacity duration-300 lg:(h-[120px] lg:text-xl)"
    :class="[props.active ? 'text-bg bg-primary border-transparent' : 'border-color-primary']"
  >
    <span><slot /></span>
  </div>
</template>
