<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = defineProps<{
  years: readonly number[];
}>();

const model = defineModel<number>({ required: true });

const NOTCH_PX = 56;
const SETTLE_DELAY_MS = 120;
const CLICK_MAX_DISTANCE = 4;

const track = ref<HTMLElement | null>(null);
const index = computed(() => Math.max(0, props.years.indexOf(model.value)));

function scrollToIndex(target: number, behavior: ScrollBehavior) {
  track.value?.scrollTo({ left: target * NOTCH_PX, behavior });
}

function nearestIndex(): number {
  const left = track.value?.scrollLeft ?? 0;
  return Math.min(props.years.length - 1, Math.max(0, Math.round(left / NOTCH_PX)));
}

function select(target: number) {
  const year = props.years[target];
  if (year !== undefined && year !== model.value)
    model.value = year;
}

let drag: { pointerId: number; startX: number; startLeft: number } | null = null;
const isDragging = ref(false);

let settleTimer: ReturnType<typeof setTimeout> | null = null;

/** Safari has no scrollend event, so the wheel settles once scrolling has been quiet for a moment. */
function onScroll() {
  if (settleTimer !== null)
    clearTimeout(settleTimer);
  settleTimer = setTimeout(() => {
    settleTimer = null;
    if (!drag)
      select(nearestIndex());
  }, SETTLE_DELAY_MS);
}

/** Touch and trackpads scroll natively; a mouse needs dragging by hand. */
function onPointerDown(event: PointerEvent) {
  if (event.pointerType !== 'mouse' || event.button !== 0 || !track.value)
    return;
  track.value.setPointerCapture(event.pointerId);
  drag = { pointerId: event.pointerId, startX: event.clientX, startLeft: track.value.scrollLeft };
  isDragging.value = true;
}

function onPointerMove(event: PointerEvent) {
  if (!drag || event.pointerId !== drag.pointerId || !track.value)
    return;
  track.value.scrollLeft = drag.startLeft - (event.clientX - drag.startX);
}

function onPointerUp(event: PointerEvent) {
  if (!drag || event.pointerId !== drag.pointerId)
    return;
  const isClick = Math.abs(event.clientX - drag.startX) < CLICK_MAX_DISTANCE;
  drag = null;
  isDragging.value = false;
  // Pointer capture sends the click to the track, so a clicked notch is found by position.
  const notch = isClick ? document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-index]') : null;
  const target = notch ? Number(notch.dataset.index) : nearestIndex();
  scrollToIndex(target, 'smooth');
  select(target);
}

function onKeydown(event: KeyboardEvent) {
  const moves: Record<string, number> = {
    ArrowLeft: index.value - 1,
    ArrowDown: index.value - 1,
    ArrowRight: index.value + 1,
    ArrowUp: index.value + 1,
    Home: 0,
    End: props.years.length - 1,
  };
  const target = moves[event.key];
  if (target === undefined)
    return;
  event.preventDefault();
  const clamped = Math.min(props.years.length - 1, Math.max(0, target));
  scrollToIndex(clamped, 'smooth');
  select(clamped);
}

watch(model, () => {
  if (!drag && nearestIndex() !== index.value)
    scrollToIndex(index.value, 'smooth');
});

onMounted(() => scrollToIndex(index.value, 'instant'));
onBeforeUnmount(() => {
  if (settleTimer !== null)
    clearTimeout(settleTimer);
});
</script>

<template>
  <div class="g-year-wheel relative">
    <div
      ref="track"
      class="g-year-track"
      :class="{ 'is-dragging': isDragging }"
      role="slider"
      tabindex="0"
      aria-label="Year"
      :aria-valuemin="years[0]"
      :aria-valuemax="years[years.length - 1]"
      :aria-valuenow="model"
      :style="{ '--notch': `${NOTCH_PX}px` }"
      @scroll.passive="onScroll"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @keydown="onKeydown"
    >
      <button
        v-for="(year, i) in years"
        :key="year"
        type="button"
        tabindex="-1"
        class="g-year-notch"
        :class="{ 'is-selected': year === model, 'is-decade': year % 10 === 0 }"
        :data-index="i"
        :aria-hidden="true"
        @click="scrollToIndex(i, 'smooth'); select(i)"
      >
        <span class="g-year-tick" />
        <span class="g-year-label g-display">{{ year }}</span>
      </button>
    </div>
    <div class="g-year-marker" aria-hidden="true" />
  </div>
</template>

<style scoped>
.g-year-track {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  padding-inline: calc(50% - var(--notch) / 2);
  cursor: grab;
  mask-image: linear-gradient(to right, transparent, black 25%, black 75%, transparent);
}

.g-year-track::-webkit-scrollbar {
  display: none;
}

.g-year-track.is-dragging {
  scroll-snap-type: none;
  cursor: grabbing;
}

.g-year-track:focus-visible {
  outline: 2px solid var(--color-text-heading);
  outline-offset: 2px;
}

.g-year-notch {
  flex: 0 0 var(--notch);
  scroll-snap-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding-block: 0.25rem;
  color: var(--color-text-body);
  cursor: inherit;
  user-select: none;
}

.g-year-tick {
  width: 2px;
  height: 10px;
  background: currentColor;
}

.g-year-notch.is-decade .g-year-tick {
  height: 18px;
}

.g-year-label {
  font-size: 0.875rem;
  transition: color 120ms ease-out;
}

.g-year-notch.is-selected {
  color: var(--color-primary);
}

.g-year-marker {
  position: absolute;
  top: 0;
  left: 50%;
  width: 3px;
  height: 22px;
  translate: -50% 0;
  background: var(--color-primary);
  box-shadow: 0 0 8px var(--color-primary);
  pointer-events: none;
}
</style>
