import { describe, expect, it } from 'vitest';
import { formatCompactNumber, formatLongNumber } from '../compact-numbers';

describe('compact-numbers.ts', () => {
  describe('formatCompactNumber()', () => {
    it('keeps three significant digits', () => {
      expect(formatCompactNumber(453)).toBe('453');
      expect(formatCompactNumber(812_000)).toBe('812K');
      expect(formatCompactNumber(67_400_000)).toBe('67.4M');
      expect(formatCompactNumber(1_410_000_000)).toBe('1.41B');
    });

    it('drops trailing zeros', () => {
      expect(formatCompactNumber(1_000)).toBe('1K');
      expect(formatCompactNumber(10_000_000)).toBe('10M');
      expect(formatCompactNumber(1_200_000_000)).toBe('1.2B');
    });
  });

  describe('formatLongNumber()', () => {
    it('spells out the magnitude', () => {
      expect(formatLongNumber(67_400_000)).toBe('67.4 million');
      expect(formatLongNumber(1_410_000_000)).toBe('1.41 billion');
      expect(formatLongNumber(812_000)).toBe('812 thousand');
    });
  });
});
