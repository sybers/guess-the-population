<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { createFlag } from '~/models/flag';

const props = defineProps({
  src: {
    type: String,
    required: true,
  },
});

const flagContainer = ref<HTMLDivElement | null>(null);

const flag = createFlag();

watch(() => props.src, () => flag.setFlagUrl(props.src), { immediate: true });

onMounted(() => flag.mount(flagContainer.value!));

onUnmounted(() => flag.unmount());
</script>

<template>
  <div ref="flagContainer" class="g-flag" />
</template>
