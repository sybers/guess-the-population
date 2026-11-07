export const MAXIMUM_ROUND_SCORE = 5000;

export function getAccuracyRatio({ population, guess }: { population: number; guess: number }): number {
  return Math.min(guess, population) / Math.max(guess, population);
}

export function getScore({ population, guess }: { population: number; guess: number }): number {
  const ratio = getAccuracyRatio({ population, guess });

  return Math.round(MAXIMUM_ROUND_SCORE * ratio * ratio);
}
