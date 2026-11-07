import { describe, expect, it } from 'vitest';
import { accuracyTone, celebrationTier } from '../accuracy';

describe('accuracyTone', () => {
  it.each([
    [1, 'great'],
    [0.8, 'great'],
    [0.79, 'close'],
    [0.5, 'close'],
    [0.49, 'off'],
    [0.01, 'off'],
  ] as const)('ratio %s is %s', (ratio, tone) => {
    expect(accuracyTone(ratio)).toBe(tone);
  });
});

describe('celebrationTier', () => {
  it.each([
    [0, 'plain'],
    [1499, 'plain'],
    [1500, 'punch'],
    [4000, 'punch'],
    [4001, 'burst'],
    [4999, 'burst'],
    [5000, 'bullseye'],
  ] as const)('%s points is %s', (score, tier) => {
    expect(celebrationTier(score)).toBe(tier);
  });
});
