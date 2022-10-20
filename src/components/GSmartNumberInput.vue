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
  <input v-autofocus class="my-3 b-none bg-transparent font-bold px-4 py-2 rounded-2 focus:bg-dark hover:bg-dark" type="text" v-bind="$attrs" :value="props.modelValue" @input="onUpdateModelValue">
</template>
