<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import GButton from '~/components/GButton.vue';
import GGameFinishedRoundRow from '~/components/GGameFinishedRoundRow.vue';
import GSocialLinks from '~/components/GSocialLinks.vue';
import { accuracyTone } from '~/lib/accuracy';
import { recordScore } from '~/lib/best-scores';
import { getAccuracyRatio } from '~/lib/score';
import { buildShareText } from '~/lib/share-text';
import { useGameStore } from '~/stores/game';

const game = useGameStore();
const scoreFormatter = new Intl.NumberFormat('en');

const totalScore = game.totalScore;
const roundCount = game.history.length;
const { isNewBest } = recordScore({ year: game.year, rounds: roundCount }, totalScore);

const averageScore = roundCount === 0 ? 0 : totalScore / roundCount;
const tierMessage = averageScore >= 3500
  ? 'Outstanding intuition!'
  : averageScore >= 2500
    ? 'Great job!'
    : averageScore >= 1500
      ? 'Solid effort, keep going!'
      : 'Practice makes perfect!';

const rounds = game.history.map(round => ({
  country: game.countries[round.countryCode],
  guess: round.guess,
}));

const displayedScore = ref(0);
let frame = 0;

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    displayedScore.value = totalScore;
    return;
  }
  const startedAt = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - startedAt) / 1200);
    displayedScore.value = Math.round(totalScore * (1 - (1 - t) ** 3));
    if (t < 1)
      frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
});
onBeforeUnmount(() => cancelAnimationFrame(frame));

function toggleSpotlight(code: string) {
  game.spotlightCode = game.spotlightCode === code ? null : code;
}

const shareFeedback = ref<string | null>(null);
let feedbackTimer: ReturnType<typeof setTimeout> | undefined;

async function share() {
  const text = buildShareText({
    year: game.year,
    tones: rounds.map(({ country, guess }) => accuracyTone(getAccuracyRatio({ guess, population: country.population }))),
    totalScore,
    url: window.location.origin,
  });
  try {
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      await navigator.share({ text });
      return;
    }
    await navigator.clipboard.writeText(text);
    shareFeedback.value = 'Copied to clipboard';
  }
  catch (error) {
    if ((error as DOMException)?.name === 'AbortError')
      return;
    shareFeedback.value = 'Could not share';
  }
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    shareFeedback.value = null;
  }, 2000);
}
onBeforeUnmount(() => clearTimeout(feedbackTimer));
</script>

<template>
  <div class="min-h-0 flex flex-1 flex-col">
    <header>
      <p class="text-caption text-text-body font-bold tracking-wider uppercase">
        Final score
      </p>
      <div class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
        <p class="text-display-xl text-text-heading g-display">
          {{ scoreFormatter.format(displayedScore) }}
        </p>
        <span v-if="isNewBest" class="new-best g-display">NEW BEST</span>
      </div>
      <p class="mt-2 text-lead text-primary">
        {{ tierMessage }}
      </p>
    </header>

    <ol class="rounds mt-6 min-h-32 flex flex-1 flex-col gap-1 overflow-y-auto" aria-label="Rounds">
      <li v-for="round in rounds" :key="round.country.code">
        <GGameFinishedRoundRow
          :country="round.country"
          :guess="round.guess"
          :active="game.spotlightCode === round.country.code"
          @select="toggleSpotlight(round.country.code)"
        />
      </li>
    </ol>

    <div class="mt-6 flex gap-3">
      <GButton v-autofocus class="flex-1" @click="game.playAgain()">
        Play again
      </GButton>
      <GButton variant="secondary" @click="share">
        Share
      </GButton>
    </div>
    <div class="mt-3 flex items-center justify-between">
      <GButton variant="link" size="small" @click="game.backToHome()">
        Back to home
      </GButton>
      <p class="text-caption text-success" aria-live="polite">
        {{ shareFeedback }}
      </p>
    </div>

    <section class="mt-6 border-t-2 border-shadow pt-6">
      <p class="text-copy text-text-body">
        Enjoyed it? I’m <b class="text-text-heading">Stanyslas</b>, and I make this game in my spare time.
      </p>
      <GSocialLinks class="mt-4" />
    </section>
  </div>
</template>

<style scoped>
.rounds {
  scrollbar-width: thin;
  scrollbar-color: var(--color-bg-muted) transparent;
}

.new-best {
  padding: 2px 10px;
  font-size: 0.9375rem;
  color: var(--color-on-primary);
  background: linear-gradient(225deg, transparent calc(var(--cut-small) * 0.7071), var(--color-primary) 0);
  filter: drop-shadow(3px 3px 0 var(--color-shadow));
  transform: rotate(-6deg);
}
</style>
