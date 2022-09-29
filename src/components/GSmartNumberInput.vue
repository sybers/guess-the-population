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
  <input my-3 type="text" v-bind="$attrs" :value="props.modelValue" @input="onUpdateModelValue">
</template>
