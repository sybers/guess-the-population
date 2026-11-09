<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { formatCompactNumber, formatLongNumber, formatTrimmedCompactNumber } from '~/lib/compact-numbers';
import { hasLearnedRulerDrag, markRulerDragLearned } from '~/lib/learned-gestures';
import {
  DEFAULT_POPULATION,
  LOG_MAX_POPULATION,
  LOG_MIN_POPULATION,
  MAX_POPULATION,
  MIN_POPULATION,
  scalePopulation,
  snapPopulation,
  stepPopulation,
} from '~/lib/population-scale';

const props = defineProps<{
  answer?: number | null;
}>();

const model = defineModel<number | null>({ required: true });

const PX_PER_DECADE = 400;
const CANVAS_HEIGHT = 88;
const BASELINE_Y = 30;
const FLING_TIME_CONSTANT = 325;
const SETTLE_TIME_CONSTANT = 70;
const OVERSCROLL_RESISTANCE = 0.3;
const TAP_MAX_DISTANCE = 6;
const TAP_MAX_DURATION = 300;
const VELOCITY_WINDOW = 100;
const REVEAL_DURATION = 1100;
const REVEAL_FIT_RATIO = 0.55;

interface Tick {
  offset: number;
  level: 'major' | 'medium' | 'minor';
  mantissa: number;
}

function mantissaRange(from: number, to: number, step: number): number[] {
  const values: number[] = [];
  for (let m = from + step; m < to - 1e-9; m += step)
    values.push(Math.round(m * 10) / 10);
  return values;
}

// Minor spacing grows with the mantissa so that ticks stay ~7px apart on a log scale.
const DECADE_TICKS: Tick[] = [
  { offset: 0, level: 'major', mantissa: 1 },
  ...[2, 3, 4, 5, 6, 7, 8, 9].map(m => ({ offset: Math.log10(m), level: 'medium' as const, mantissa: m })),
  ...[...mantissaRange(1, 2, 0.1), ...mantissaRange(2, 5, 0.2), ...mantissaRange(5, 10, 0.5)]
    .filter(m => !Number.isInteger(m))
    .map(m => ({ offset: Math.log10(m), level: 'minor' as const, mantissa: m })),
];

const rootEl = ref<HTMLElement | null>(null);
const canvasEl = ref<HTMLCanvasElement | null>(null);

const isTouched = ref(model.value !== null);
const displayValue = ref(snapPopulation(model.value ?? DEFAULT_POPULATION));
const isDragging = ref(false);
const isRevealed = computed(() => props.answer != null);

let center = Math.log10(displayValue.value);
let scale = PX_PER_DECADE;
let width = 0;
let bandProgress = 0;
let answerMarkerProgress = 0;
let revealedGuessLog = center;

let motionFrame = 0;
let renderFrame = 0;
let pendingKeyTarget: number | null = null;
let wheelSettleTimer: ReturnType<typeof setTimeout> | undefined;
let hintTimer: ReturnType<typeof setTimeout> | undefined;
let lastHapticDecade = Math.floor(center);
let lastHapticAt = 0;
let prefersReducedMotion = false;
let resizeObserver: ResizeObserver | null = null;
let colors = { primary: '#fffc4e', success: '#4bdf48', heading: '#ffffff', body: '#b1bbc8', bg: '#220d47' };

interface DragState {
  pointerId: number;
  startX: number;
  lastX: number;
  startedAt: number;
  hasMoved: boolean;
  samples: { time: number; x: number }[];
}
let drag: DragState | null = null;

const hasLearnedDrag = ref(hasLearnedRulerDrag());

const formattedValue = computed(() => formatCompactNumber(displayValue.value));
const ariaValueText = computed(() => isTouched.value
  ? `${formatLongNumber(displayValue.value)} people`
  : 'No guess yet. Drag the ruler or use the arrow keys.');

function clampLog(value: number): number {
  return Math.min(LOG_MAX_POPULATION, Math.max(LOG_MIN_POPULATION, value));
}

function snapLog(value: number): number {
  return Math.log10(snapPopulation(10 ** value));
}

function requestRender() {
  if (renderFrame || typeof window === 'undefined')
    return;
  renderFrame = requestAnimationFrame(() => {
    renderFrame = 0;
    draw();
  });
}

function vibrate(duration: number) {
  if (typeof navigator === 'undefined' || !('vibrate' in navigator))
    return;
  const now = performance.now();
  if (now - lastHapticAt < 60)
    return;
  lastHapticAt = now;
  navigator.vibrate(duration);
}

function setCenter(value: number) {
  center = value;

  const decade = Math.floor(clampLog(value) + 1e-9);
  if (decade !== lastHapticDecade) {
    lastHapticDecade = decade;
    if (isTouched.value && !isRevealed.value)
      vibrate(10);
  }

  if (isTouched.value) {
    const snapped = snapPopulation(10 ** value);
    if (snapped !== displayValue.value)
      displayValue.value = snapped;
    if (model.value !== snapped)
      model.value = snapped;
  }

  requestRender();
}

function markTouched() {
  if (isTouched.value)
    return;
  isTouched.value = true;
  clearTimeout(hintTimer);
  setCenter(center);
}

function cancelMotion() {
  if (motionFrame)
    cancelAnimationFrame(motionFrame);
  motionFrame = 0;
  pendingKeyTarget = null;
}

// Exponential approach (kinetic scrolling): quick start, long soft landing exactly on target.
function glideTo(target: number, timeConstant: number, onDone?: () => void) {
  cancelMotion();
  const amplitude = target - center;
  if (prefersReducedMotion || Math.abs(amplitude) * scale < 0.5) {
    setCenter(target);
    onDone?.();
    return;
  }
  const startedAt = performance.now();
  const step = (now: number) => {
    const remaining = amplitude * Math.exp(-(now - startedAt) / timeConstant);
    if (Math.abs(remaining) * scale < 0.3) {
      motionFrame = 0;
      setCenter(target);
      onDone?.();
      return;
    }
    setCenter(target - remaining);
    motionFrame = requestAnimationFrame(step);
  };
  motionFrame = requestAnimationFrame(step);
}

// Fixed duration, for discrete jumps (keys, taps) where an exponential tail would keep the readout ticking.
function tweenTo(target: number, duration: number, onDone?: () => void) {
  cancelMotion();
  const from = center;
  if (prefersReducedMotion || Math.abs(target - from) * scale < 0.5) {
    setCenter(target);
    onDone?.();
    return;
  }
  const startedAt = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - startedAt) / duration);
    if (t >= 1) {
      motionFrame = 0;
      setCenter(target);
      onDone?.();
      return;
    }
    setCenter(from + (target - from) * easeOutCubic(t));
    motionFrame = requestAnimationFrame(step);
  };
  motionFrame = requestAnimationFrame(step);
}

function settle(timeConstant = SETTLE_TIME_CONSTANT) {
  glideTo(snapLog(center), timeConstant);
}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
}

function playDragHint() {
  if (prefersReducedMotion || hasLearnedDrag.value || isTouched.value || isRevealed.value)
    return;
  cancelMotion();
  const origin = center;
  const duration = 1200;
  const startedAt = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - startedAt) / duration);
    const offset = Math.sin(t * Math.PI * 4) * (1 - t) * 0.09;
    if (t >= 1) {
      motionFrame = 0;
      setCenter(origin);
      return;
    }
    setCenter(origin + offset);
    motionFrame = requestAnimationFrame(step);
  };
  motionFrame = requestAnimationFrame(step);
}

function onPointerDown(event: PointerEvent) {
  if (isRevealed.value || event.button !== 0)
    return;
  cancelMotion();
  clearTimeout(wheelSettleTimer);
  rootEl.value?.setPointerCapture(event.pointerId);
  rootEl.value?.focus({ preventScroll: true });
  drag = {
    pointerId: event.pointerId,
    startX: event.clientX,
    lastX: event.clientX,
    startedAt: performance.now(),
    hasMoved: false,
    samples: [{ time: performance.now(), x: event.clientX }],
  };
  isDragging.value = true;
}

function onPointerMove(event: PointerEvent) {
  if (!drag || event.pointerId !== drag.pointerId)
    return;

  const dx = event.clientX - drag.lastX;
  drag.lastX = event.clientX;
  if (!drag.hasMoved && Math.abs(event.clientX - drag.startX) > TAP_MAX_DISTANCE) {
    drag.hasMoved = true;
    markTouched();
    if (!hasLearnedDrag.value) {
      hasLearnedDrag.value = true;
      markRulerDragLearned();
    }
  }
  if (!drag.hasMoved)
    return;

  const now = performance.now();
  drag.samples.push({ time: now, x: event.clientX });
  while (drag.samples.length > 2 && now - drag.samples[0].time > VELOCITY_WINDOW)
    drag.samples.shift();

  let delta = -dx / scale;
  const isPastBounds = (center <= LOG_MIN_POPULATION && delta < 0) || (center >= LOG_MAX_POPULATION && delta > 0);
  if (isPastBounds)
    delta *= OVERSCROLL_RESISTANCE;

  setCenter(center + delta);
}

function releaseVelocity(state: DragState, releasedAt: number): number {
  const recent = state.samples.filter(sample => releasedAt - sample.time <= VELOCITY_WINDOW);
  const first = recent[0];
  const last = recent.at(-1);
  if (!first || !last || first === last)
    return 0;
  const elapsed = last.time - first.time;
  if (elapsed <= 0 || releasedAt - last.time > 50)
    return 0;
  return (last.x - first.x) / elapsed;
}

function endDrag(event: PointerEvent, cancelled: boolean) {
  if (!drag || event.pointerId !== drag.pointerId)
    return;
  const state = drag;
  drag = null;
  isDragging.value = false;
  const now = performance.now();

  if (!state.hasMoved) {
    if (!cancelled && now - state.startedAt < TAP_MAX_DURATION && rootEl.value) {
      markTouched();
      const rect = rootEl.value.getBoundingClientRect();
      const tapped = center + (event.clientX - rect.left - width / 2) / scale;
      tweenTo(snapLog(clampLog(tapped)), 220);
    }
    return;
  }

  if (center < LOG_MIN_POPULATION || center > LOG_MAX_POPULATION) {
    glideTo(clampLog(center), 90);
    return;
  }

  const velocity = releaseVelocity(state, now);
  if (Math.abs(velocity) < 0.05) {
    settle();
    return;
  }

  const projected = center - (velocity * FLING_TIME_CONSTANT) / scale;
  glideTo(snapLog(clampLog(projected)), FLING_TIME_CONSTANT);
}

function onWheel(event: WheelEvent) {
  if (isRevealed.value)
    return;
  event.preventDefault();
  cancelMotion();
  markTouched();

  const isHorizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
  const lineHeight = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1;
  const pixels = (isHorizontal ? event.deltaX : event.deltaY) * lineHeight;

  setCenter(clampLog(center + pixels / scale));
  clearTimeout(wheelSettleTimer);
  wheelSettleTimer = setTimeout(settle, 140);
}

function onKeydown(event: KeyboardEvent) {
  if (isRevealed.value)
    return;

  const current = pendingKeyTarget ?? displayValue.value;
  const digits = event.shiftKey ? 2 : 3;
  let next: number | null = null;

  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowUp':
      next = stepPopulation(current, 1, digits);
      break;
    case 'ArrowLeft':
    case 'ArrowDown':
      next = stepPopulation(current, -1, digits);
      break;
    case 'PageUp':
      next = scalePopulation(current, 10);
      break;
    case 'PageDown':
      next = scalePopulation(current, 1 / 10);
      break;
    case 'Home':
      next = MIN_POPULATION;
      break;
    case 'End':
      next = MAX_POPULATION;
      break;
  }
  if (next === null)
    return;

  event.preventDefault();
  if (!isTouched.value) {
    isTouched.value = true;
    clearTimeout(hintTimer);
  }
  const target = next;
  const isBigJump = Math.abs(Math.log10(target) - Math.log10(current)) > 0.5;
  tweenTo(Math.log10(target), isBigJump ? 260 : 120, () => {
    pendingKeyTarget = null;
  });
  if (motionFrame)
    pendingKeyTarget = target;
}

function startReveal(answer: number) {
  cancelMotion();
  clearTimeout(wheelSettleTimer);
  drag = null;
  isDragging.value = false;

  const guessLog = Math.log10(model.value ?? displayValue.value);
  const answerLog = Math.log10(answer);
  revealedGuessLog = guessLog;
  setCenter(guessLog);

  const span = Math.abs(answerLog - guessLog);
  const fromCenter = guessLog;
  const toCenter = (guessLog + answerLog) / 2;
  const fromScale = scale;
  const toScale = span > 0 && width > 0 ? Math.min(PX_PER_DECADE, (width * REVEAL_FIT_RATIO) / span) : PX_PER_DECADE;

  if (prefersReducedMotion) {
    center = toCenter;
    scale = toScale;
    bandProgress = 1;
    answerMarkerProgress = 1;
    requestRender();
    return;
  }

  const startedAt = performance.now() + 120;
  const step = (now: number) => {
    const t = Math.max(0, Math.min(1, (now - startedAt) / REVEAL_DURATION));
    const eased = easeInOutCubic(t);
    center = fromCenter + (toCenter - fromCenter) * eased;
    scale = fromScale + (toScale - fromScale) * eased;
    bandProgress = easeInOutCubic(Math.min(1, t / 0.85));
    answerMarkerProgress = easeOutBack(Math.max(0, (t - 0.7) / 0.3));
    requestRender();
    if (t < 1)
      motionFrame = requestAnimationFrame(step);
    else
      motionFrame = 0;
  };
  motionFrame = requestAnimationFrame(step);
}

watch(() => props.answer, (answer) => {
  if (answer != null)
    startReveal(answer);
});

function readColors() {
  const styles = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback;
  colors = {
    primary: read('--color-primary', colors.primary),
    success: read('--color-success', colors.success),
    heading: read('--color-text-heading', colors.heading),
    body: read('--color-text-body', colors.body),
    bg: read('--color-bg', colors.bg),
  };
}

function drawMarker(ctx: CanvasRenderingContext2D, x: number, color: string, progress = 1) {
  if (progress <= 0)
    return;
  const top = BASELINE_Y - 4;
  const length = 40 * progress;

  ctx.save();
  if (!isRevealed.value) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
  }
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x) - 1.5, top, 3, length);

  ctx.beginPath();
  ctx.moveTo(x, top + 2);
  ctx.lineTo(x - 7 * progress, top - 10 * progress);
  ctx.lineTo(x + 7 * progress, top - 10 * progress);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMarkerLabel(ctx: CanvasRenderingContext2D, x: number, text: string, color: string, align: 'left' | 'right' | 'center', alpha = 1) {
  if (alpha <= 0)
    return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.font = '700 10px "DM Sans", sans-serif';
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.textAlign = align === 'center' ? 'center' : align === 'left' ? 'left' : 'right';
  const offset = align === 'left' ? 10 : align === 'right' ? -10 : 0;
  ctx.fillText(text, x + offset, 8);
  ctx.restore();
}

function draw() {
  const canvas = canvasEl.value;
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx || width === 0)
    return;

  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, CANVAS_HEIGHT);

  const half = width / 2;
  const toX = (log: number) => half + (log - center) * scale;
  const visibleMin = center - half / scale;
  const visibleMax = center + half / scale;

  ctx.strokeStyle = colors.body;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(Math.max(0, toX(LOG_MIN_POPULATION)), BASELINE_Y + 0.5);
  ctx.lineTo(Math.min(width, toX(LOG_MAX_POPULATION)), BASELINE_Y + 0.5);
  ctx.stroke();

  if (isRevealed.value && props.answer != null) {
    const guessX = toX(revealedGuessLog);
    const answerX = toX(Math.log10(props.answer));
    const bandEndX = guessX + (answerX - guessX) * bandProgress;
    const gradient = ctx.createLinearGradient(guessX, 0, answerX, 0);
    gradient.addColorStop(0, colors.primary);
    gradient.addColorStop(1, colors.success);
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = gradient;
    ctx.fillRect(Math.min(guessX, bandEndX), BASELINE_Y - 4, Math.abs(bandEndX - guessX), 40);
  }

  const showMinor = scale >= 260;
  const showMedium = scale >= 70;
  const showMediumLabels = scale >= 220;
  const majorLabelEvery = Math.max(1, Math.ceil(52 / scale));
  const emphasiseCenter = !isRevealed.value;

  const firstDecade = Math.floor(Math.max(visibleMin, LOG_MIN_POPULATION)) - 1;
  const lastDecade = Math.ceil(Math.min(visibleMax, LOG_MAX_POPULATION));

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  for (let decade = firstDecade; decade <= lastDecade; decade++) {
    for (const tick of DECADE_TICKS) {
      if ((tick.level === 'minor' && !showMinor) || (tick.level === 'medium' && !showMedium))
        continue;

      const log = decade + tick.offset;
      if (log < LOG_MIN_POPULATION - 1e-9 || log > LOG_MAX_POPULATION + 1e-9)
        continue;
      const x = toX(log);
      if (x < -40 || x > width + 40)
        continue;

      const distance = Math.min(1, Math.abs(x - half) / half);
      const proximity = emphasiseCenter ? 1 - distance * 0.55 : 0.8;
      const length = tick.level === 'major' ? 26 : tick.level === 'medium' ? 16 : 9;

      ctx.globalAlpha = (tick.level === 'minor' ? 0.45 : tick.level === 'medium' ? 0.7 : 1) * proximity;
      ctx.fillStyle = tick.level === 'major' ? colors.heading : colors.body;
      ctx.fillRect(Math.round(x) - (tick.level === 'major' ? 1 : 0.5), BASELINE_Y, tick.level === 'major' ? 2 : 1, length);

      const value = 10 ** decade * tick.mantissa;
      if (tick.level === 'major' && decade % majorLabelEvery === 0) {
        ctx.globalAlpha = proximity;
        ctx.font = '700 12px "DM Sans", sans-serif';
        ctx.fillStyle = colors.heading;
        ctx.fillText(formatTrimmedCompactNumber(value), x, BASELINE_Y + 46);
      }
      else if (showMediumLabels && (tick.mantissa === 2 || tick.mantissa === 5)) {
        ctx.globalAlpha = proximity * 0.75;
        ctx.font = '500 10px "DM Sans", sans-serif';
        ctx.fillStyle = colors.body;
        ctx.fillText(formatTrimmedCompactNumber(value), x, BASELINE_Y + 44);
      }
    }
  }
  ctx.globalAlpha = 1;

  if (!isRevealed.value || props.answer == null) {
    drawMarker(ctx, half, colors.primary);
    return;
  }

  const guessX = toX(revealedGuessLog);
  const answerX = toX(Math.log10(props.answer));
  drawMarker(ctx, guessX, colors.primary);
  drawMarker(ctx, answerX, colors.success, answerMarkerProgress);

  const gap = Math.abs(answerX - guessX);
  if (gap < 4) {
    drawMarkerLabel(ctx, answerX, 'BULLSEYE', colors.success, 'center', answerMarkerProgress);
    return;
  }
  const answerIsRight = answerX > guessX;
  const labelsInside = gap > 140;
  drawMarkerLabel(ctx, guessX, 'YOU', colors.primary, labelsInside === answerIsRight ? 'left' : 'right');
  drawMarkerLabel(ctx, answerX, formatCompactNumber(props.answer), colors.success, labelsInside === answerIsRight ? 'right' : 'left', answerMarkerProgress);
}

function resize() {
  const root = rootEl.value;
  const canvas = canvasEl.value;
  if (!root || !canvas)
    return;
  width = root.clientWidth;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(CANVAS_HEIGHT * dpr);
  draw();
}

onMounted(() => {
  prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  readColors();
  resize();
  resizeObserver = new ResizeObserver(resize);
  if (rootEl.value) {
    resizeObserver.observe(rootEl.value);
    rootEl.value.addEventListener('wheel', onWheel, { passive: false });
    rootEl.value.focus({ preventScroll: true });
  }
  document.fonts?.ready.then(requestRender);
  hintTimer = setTimeout(playDragHint, 900);
  if (props.answer != null)
    startReveal(props.answer);
});

onBeforeUnmount(() => {
  cancelMotion();
  if (renderFrame)
    cancelAnimationFrame(renderFrame);
  clearTimeout(wheelSettleTimer);
  clearTimeout(hintTimer);
  resizeObserver?.disconnect();
  rootEl.value?.removeEventListener('wheel', onWheel);
});
</script>

<template>
  <div class="select-none">
    <div class="h-24 flex flex-col items-center justify-center text-center" aria-live="polite">
      <Transition
        mode="out-in"
        enter-active-class="transition duration-250 ease-out"
        enter-from-class="opacity-0 translate-y-2"
        leave-active-class="transition duration-150 ease-in"
        leave-to-class="opacity-0 -translate-y-2"
      >
        <div v-if="isRevealed" key="reveal">
          <slot name="reveal" />
        </div>
        <div v-else key="value" aria-hidden="true">
          <p class="text-display-xl text-text-heading g-display">
            <Transition
              mode="out-in"
              enter-active-class="transition duration-200 ease-out"
              enter-from-class="opacity-0 scale-90"
              leave-active-class="unknown-leave transition duration-150 ease-in"
              leave-to-class="unknown-leave-to"
            >
              <span v-if="isTouched" key="value" class="inline-block">{{ formattedValue }}</span>
              <span v-else key="unknown" class="unknown inline-block">?</span>
            </Transition>
          </p>
          <p class="mt-2 text-caption text-text-body">
            <template v-if="isTouched">
              {{ formatLongNumber(displayValue) }} people
            </template>
            <template v-else-if="!hasLearnedDrag">
              <span class="i-carbon-arrows-horizontal mr-1 inline-block align-[-0.2em]" />
              Drag the ruler to guess
            </template>
            <template v-else>
              &nbsp;
            </template>
          </p>
        </div>
      </Transition>
    </div>

    <div
      ref="rootEl"
      role="slider"
      :tabindex="isRevealed ? -1 : 0"
      aria-label="Population guess"
      aria-orientation="horizontal"
      :aria-valuemin="MIN_POPULATION"
      :aria-valuemax="MAX_POPULATION"
      :aria-valuenow="displayValue"
      :aria-valuetext="ariaValueText"
      :aria-disabled="isRevealed || undefined"
      class="ruler relative mt-3 rounded-lg outline-none focus-visible:(outline-2 outline-primary outline-offset-4 outline-solid)"
      :class="isRevealed ? 'cursor-default' : isDragging ? 'cursor-grabbing' : 'cursor-grab'"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="endDrag($event, false)"
      @pointercancel="endDrag($event, true)"
      @keydown="onKeydown"
    >
      <canvas ref="canvasEl" class="ruler-canvas block w-full" :style="{ height: `${CANVAS_HEIGHT}px` }" aria-hidden="true" />
    </div>
  </div>
</template>

<style scoped>
.ruler {
  touch-action: pan-y;
  -webkit-tap-highlight-color: transparent;
}

.unknown {
  color: var(--color-primary);
  text-shadow: 4px 4px 0 var(--color-shadow);
  transform: rotate(-8deg);
  animation: unknown-wobble 2.4s ease-in-out infinite;
}

@keyframes unknown-wobble {
  0%,
  70%,
  100% {
    transform: rotate(-8deg);
  }

  80% {
    transform: rotate(6deg);
  }

  90% {
    transform: rotate(-12deg);
  }
}

.unknown-leave {
  animation: none;
}

.unknown-leave-to {
  opacity: 0;
  transform: scale(0.5) rotate(20deg);
}

@media (prefers-reduced-motion: reduce) {
  .unknown {
    animation: none;
  }
}

.ruler-canvas {
  mask-image: linear-gradient(to right, transparent, black 12%, black 88%, transparent);
}
</style>
