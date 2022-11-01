<script setup lang="ts">
const props = defineProps({
  modelValue: {
    type: String,
    required: true,
  },
});

const emit = defineEmits(['update:modelValue']);

const onUpdateModelValue = (event: Event) => {
  const value = (event.target as HTMLInputElement).value;

  emit('update:modelValue', value);
};
</script>

<template>
  <input v-autofocus class="g-smart-number-input" type="text" v-bind="$attrs" :value="props.modelValue" @input="onUpdateModelValue">
</template>

<style scoped lang="scss">
.g-smart-number-input {
  padding: 8px 16px;
  font-size: 16px;
  width: 100%;
  border: 2px solid var(--color-primary);
  border-radius: 4px;
  color: var(--color-text-heading);
  background-color: var(--color-bg-muted);

  @media (min-width: 1024px) {
    padding: 16px 28px;
    font-size: 24px;
    max-width: 24rem;
  }
}
</style>
