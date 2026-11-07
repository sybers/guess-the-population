<script setup lang="ts" generic="T extends string | number">
import { useId } from 'vue';

defineProps<{
  label: string;
  options: readonly { value: T; label: string }[];
}>();

const model = defineModel<T>({ required: true });

const name = useId();
</script>

<template>
  <fieldset class="flex items-center gap-4">
    <legend class="sr-only">
      {{ label }}
    </legend>
    <span class="text-caption text-text-body font-bold tracking-wider uppercase" aria-hidden="true">{{ label }}</span>
    <div class="flex bg-shadow p-1">
      <label
        v-for="option in options"
        :key="option.value"
        class="g-segment relative min-w-12 cursor-pointer px-4 py-2 text-center text-copy font-bold"
        :class="model === option.value ? 'bg-primary text-on-primary' : 'text-text-body hover:text-text-heading'"
      >
        <input
          v-model="model"
          type="radio"
          class="sr-only"
          :name="name"
          :value="option.value"
        >
        {{ option.label }}
      </label>
    </div>
  </fieldset>
</template>

<style scoped>
.g-segment:has(input:focus-visible) {
  outline: 2px solid var(--color-text-heading);
  outline-offset: 2px;
}
</style>
