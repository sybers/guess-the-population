<script setup lang="ts">
const props = defineProps({
  modelValue: {
    type: String,
    required: true,
  },
});

const emit = defineEmits(['update:modelValue']);

function onUpdateModelValue(event: Event) {
  const value = (event.target as HTMLInputElement).value;

  emit('update:modelValue', value);
}
</script>

<template>
  <input v-autofocus class="w-full border-2 border-primary rounded bg-bg-muted px-2 py-4 text-xl color-primary font-bold lg:(px-2 py-3)" type="text" v-bind="$attrs" :value="props.modelValue" @input="onUpdateModelValue">
</template>
