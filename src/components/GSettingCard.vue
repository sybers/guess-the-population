<script setup lang="ts">
const props = defineProps({
  active: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <div class="g-setting-card w-[120px] h-[120px]" :class="{ 'g-setting-card--active': props.active }">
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
  font-size: 24px;
  font-weight: 900;
  cursor: default;
  -webkit-user-select: none;

  &--active {
    opacity: 1;
    color: var(--color-secondary);
    border-color: var(--color-secondary);
  }
}
</style>
