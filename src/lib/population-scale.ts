export const MIN_POPULATION = 100;
export const MAX_POPULATION = 5_000_000_000;
export const DEFAULT_POPULATION = 10_000_000;

export const LOG_MIN_POPULATION = Math.log10(MIN_POPULATION);
export const LOG_MAX_POPULATION = Math.log10(MAX_POPULATION);

export const GUESS_SIGNIFICANT_DIGITS = 3;

// Absorbs floating point noise such as 67.4e6 / 1e5 === 673.9999999.
const EPSILON = 1e-9;

export function clampPopulation(value: number): number {
  return Math.min(MAX_POPULATION, Math.max(MIN_POPULATION, value));
}

function stepSizeAt(exponent: number, digits: number): number {
  return 10 ** (exponent - digits + 1);
}

export function roundToSignificantDigits(value: number, digits: number): number {
  if (value <= 0)
    return 0;

  const step = stepSizeAt(Math.floor(Math.log10(value)), digits);

  return Math.round(value / step) * step;
}

export function snapPopulation(value: number): number {
  return clampPopulation(roundToSignificantDigits(clampPopulation(value), GUESS_SIGNIFICANT_DIGITS));
}

export function stepPopulation(value: number, direction: 1 | -1, digits: number = GUESS_SIGNIFICANT_DIGITS): number {
  const exponent = Math.floor(Math.log10(value) + EPSILON);

  if (direction > 0) {
    const step = stepSizeAt(exponent, digits);
    return snapPopulation(Math.floor(value / step + EPSILON) * step + step);
  }

  // Just below a power of ten the grid is ten times finer: 100M steps down to 99.9M, not 99M.
  const isPowerOfTen = Math.abs(value - 10 ** exponent) < 10 ** exponent * EPSILON;
  const step = stepSizeAt(isPowerOfTen ? exponent - 1 : exponent, digits);

  return snapPopulation(Math.ceil(value / step - EPSILON) * step - step);
}

export function scalePopulation(value: number, factor: number): number {
  return snapPopulation(value * factor);
}
