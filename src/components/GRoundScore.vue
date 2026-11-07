<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { ACCURACY_TONE_COLOR_VAR, accuracyTone, celebrationTier, COUNT_UP_DURATION } from '~/lib/accuracy';
import { formatCompactNumber } from '~/lib/compact-numbers';
import { describeDeviation } from '~/lib/deviation';
import { getAccuracyRatio, getScore } from '~/lib/score';

const props = defineProps<{
  guess: number;
  population: number;
}>();

const emit = defineEmits<{
  counted: [];
}>();

const PARTICLE_COUNT = 22;
const scoreFormatter = new Intl.NumberFormat('en');

const score = computed(() => getScore(props));
const tier = computed(() => celebrationTier(score.value));
const toneColor = computed(() => `var(${ACCURACY_TONE_COLOR_VAR[accuracyTone(getAccuracyRatio(props))]})`);
const deviation = computed(() => describeDeviation(props));

const displayedScore = ref(0);
const scoreEl = ref<HTMLElement | null>(null);
const showBurst = ref(false);
const showStamp = ref(false);

const particles = Array.from({ length: PARTICLE_COUNT }, (_, index) => {
  const angle = (index / PARTICLE_COUNT) * Math.PI * 2 + Math.random() * 0.4;
  const distance = 70 + Math.random() * 70;
  return {
    '--dx': `${Math.cos(angle) * distance}px`,
    '--dy': `${Math.sin(angle) * distance * 0.7}px`,
    '--rot': `${Math.round(Math.random() * 360)}deg`,
    '--delay': `${Math.round(Math.random() * 80)}ms`,
    'background': index % 2 ? 'var(--color-primary)' : 'var(--color-success)',
  };
});

let frame = 0;

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

function celebrate() {
  if (tier.value !== 'plain') {
    scoreEl.value?.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(0.97)' }, { transform: 'scale(1)' }],
      { duration: 380, easing: 'ease-out' },
    );
  }
  if (tier.value === 'burst' || tier.value === 'bullseye')
    showBurst.value = true;
  if (tier.value === 'bullseye') {
    showStamp.value = true;
    navigator.vibrate?.([20, 40, 30]);
  }
  emit('counted');
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    displayedScore.value = score.value;
    if (tier.value === 'bullseye')
      showStamp.value = true;
    emit('counted');
    return;
  }

  const duration = COUNT_UP_DURATION[tier.value];
  const startedAt = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - startedAt) / duration);
    displayedScore.value = Math.round(score.value * easeOutCubic(t));
    if (t < 1)
      frame = requestAnimationFrame(step);
    else
      celebrate();
  };
  frame = requestAnimationFrame(step);
});

onBeforeUnmount(() => cancelAnimationFrame(frame));
</script>

<template>
  <div class="relative">
    <p class="sr-only">
      {{ score }} points. {{ deviation.label }}.
    </p>
    <div aria-hidden="true">
      <p ref="scoreEl" class="text-display-xl g-display" :style="{ color: toneColor }">
        +{{ scoreFormatter.format(displayedScore) }}
      </p>
      <p class="mt-2 h-6 flex items-center justify-center gap-1 text-caption text-text-body">
        <span v-if="showStamp" class="stamp g-display">BULLSEYE</span>
        <template v-else>
          {{ deviation.direction === 'exact' ? 'Spot on' : deviation.label }}
        </template>
        · you said {{ formatCompactNumber(guess) }}
      </p>
    </div>

    <div v-if="showBurst" class="pointer-events-none absolute left-1/2 top-7" aria-hidden="true">
      <span v-for="(style, index) in particles" :key="index" class="particle" :style="style" />
    </div>
  </div>
</template>

<style scoped>
.particle {
  position: absolute;
  width: 8px;
  height: 8px;
  opacity: 0;
  animation: burst 700ms cubic-bezier(0.2, 0.7, 0.3, 1) var(--delay) forwards;
}

@keyframes burst {
  from {
    opacity: 1;
    transform: translate(-50%, -50%) rotate(0) scale(1);
  }
  to {
    opacity: 0;
    transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) rotate(var(--rot)) scale(0.4);
  }
}

.stamp {
  display: inline-block;
  margin-right: 4px;
  padding: 2px 10px;
  font-size: 0.9375rem;
  color: var(--color-on-primary);
  background: linear-gradient(225deg, transparent calc(var(--cut-small) * 0.7071), var(--color-success) 0);
  filter: drop-shadow(3px 3px 0 var(--color-shadow));
  transform: rotate(-8deg);
  animation: stamp 360ms cubic-bezier(0.3, 1.6, 0.5, 1) both;
}

@keyframes stamp {
  from {
    opacity: 0;
    transform: rotate(-8deg) scale(2.4);
  }
  to {
    opacity: 1;
    transform: rotate(-8deg) scale(1);
  }
}
</style>
