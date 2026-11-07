import { MAXIMUM_ROUND_SCORE } from './score';

export type AccuracyTone = 'great' | 'close' | 'off';

export function accuracyTone(accuracyRatio: number): AccuracyTone {
  if (accuracyRatio >= 0.8)
    return 'great';
  if (accuracyRatio >= 0.5)
    return 'close';
  return 'off';
}

export const ACCURACY_TONE_COLOR_VAR: Record<AccuracyTone, string> = {
  great: '--color-success',
  close: '--color-primary',
  off: '--color-danger',
};

export type CelebrationTier = 'plain' | 'punch' | 'burst' | 'bullseye';

export function celebrationTier(roundScore: number): CelebrationTier {
  if (roundScore >= MAXIMUM_ROUND_SCORE)
    return 'bullseye';
  if (roundScore > 4000)
    return 'burst';
  if (roundScore >= 1500)
    return 'punch';
  return 'plain';
}

export const COUNT_UP_DURATION: Record<CelebrationTier, number> = {
  plain: 600,
  punch: 800,
  burst: 1000,
  bullseye: 1100,
};
