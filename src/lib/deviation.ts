import { formatTrimmedCompactNumber } from './compact-numbers';

export type DeviationDirection = 'exact' | 'high' | 'low';

export interface Deviation {
  direction: DeviationDirection;
  label: string;
}

const TRAILING_ZERO_DECIMAL = /\.0$/;

function formatMultiplier(multiplier: number): string {
  const rounded = multiplier < 10
    ? multiplier.toFixed(1).replace(TRAILING_ZERO_DECIMAL, '')
    : formatTrimmedCompactNumber(multiplier);
  return `${rounded}×`;
}

export function describeDeviation({ guess, population }: { guess: number; population: number }): Deviation {
  const ratio = guess / population;

  if (ratio >= 2)
    return { direction: 'high', label: `${formatMultiplier(ratio)} too high` };
  if (ratio <= 0.5)
    return { direction: 'low', label: `${formatMultiplier(1 / ratio)} too low` };

  const percent = Math.round(Math.abs(ratio - 1) * 100);
  if (percent === 0)
    return { direction: 'exact', label: 'Spot on!' };

  return ratio > 1
    ? { direction: 'high', label: `${percent}% too high` }
    : { direction: 'low', label: `${percent}% too low` };
}
