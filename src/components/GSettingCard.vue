<script setup lang="ts">
const props = defineProps({
  active: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <div class="g-setting-card font-900 w-[80px] h-[80px] lg:w-[120px] lg:h-[120px] lg:text-xl" :class="{ 'g-setting-card--active': props.active }">
    <span><slot /></span>
  </div>
</template>

<style scoped lang="scss">
.g-setting-card {
  display: flex;
  justify-content: center;
  align-items: center;
  background: var(--color-primary);
  border-radius: 12px;
  border: 4px solid transparent;
  opacity: 0.7;
  cursor: pointer;
  -webkit-user-select: none;

  &--active {
    opacity: 1;
    color: var(--color-secondary);
    border-color: var(--color-secondary);
  }
}
</style>
