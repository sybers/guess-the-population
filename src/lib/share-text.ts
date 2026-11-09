import type { AccuracyTone } from './accuracy';

const TONE_SQUARES: Record<AccuracyTone, string> = {
  great: '🟩',
  close: '🟨',
  off: '🟥',
};

export function buildShareText({ year, tones, totalScore, url }: { year: number; tones: AccuracyTone[]; totalScore: number; url: string }): string {
  const score = new Intl.NumberFormat('en').format(totalScore);
  return [
    `Guess the Population ${year} — ${score} pts in ${tones.length} rounds`,
    tones.map(tone => TONE_SQUARES[tone]).join(''),
    url,
  ].join('\n');
}
