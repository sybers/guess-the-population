import { describe, expect, it } from 'vitest';
import { formatCompactNumber, parseCompactNumber } from '../compact-numbers';

describe('compact-numbers.ts', () => {
  describe('parseCompactNumber()', () => {
    it('should parse a string containing a number writter in compact form', () => {
      expect(parseCompactNumber('1k')).toBe(1_000);

      expect(parseCompactNumber('92')).toBe(92);
      expect(parseCompactNumber('1.2K')).toBe(1200);
      expect(parseCompactNumber('1K')).toBe(1_000);
      expect(parseCompactNumber('10k')).toBe(10_000);
      expect(parseCompactNumber('100k')).toBe(100_000);
      expect(parseCompactNumber('250K')).toBe(250_000);
      expect(parseCompactNumber('1M')).toBe(1e6);
      expect(parseCompactNumber('3.6M')).toBe(3_600_000);
      expect(parseCompactNumber('10M')).toBe(1e7);
      expect(parseCompactNumber('100M')).toBe(1e8);
      expect(parseCompactNumber('1B')).toBe(1e9);
      expect(parseCompactNumber('1.2B')).toBe(1.2e9);
    });

    it('should ignore unit casing', () => {
      expect(parseCompactNumber('1k')).toBe(parseCompactNumber('1K'));
      expect(parseCompactNumber('1M')).toBe(parseCompactNumber('1M'));
      expect(parseCompactNumber('1B')).toBe(parseCompactNumber('1B'));
    });

    it('should return "NaN" when the unit is unknown', () => {
      expect(parseCompactNumber('2.3F')).toBe(Number.NaN);
    });

    it('should return "NaN" when the value could not be parsed', () => {
      expect(parseCompactNumber('blop')).toBe(Number.NaN);
      expect(parseCompactNumber('-1M')).toBe(Number.NaN);
    });
  });

  describe('formatCompactNumber()', () => {
    it('should format a number to its compact form', () => {
      expect(formatCompactNumber(92)).toBe('92');
      expect(formatCompactNumber(1200)).toBe('1.2K');
      expect(formatCompactNumber(1_000)).toBe('1K');
      expect(formatCompactNumber(10_000)).toBe('10K');
      expect(formatCompactNumber(100_000)).toBe('100K');
      expect(formatCompactNumber(250_300)).toBe('250K');
      expect(formatCompactNumber(1_000_000)).toBe('1M');
      expect(formatCompactNumber(3_600_000)).toBe('3.6M');
      expect(formatCompactNumber(1e7)).toBe('10M');
      expect(formatCompactNumber(1e8)).toBe('100M');
      expect(formatCompactNumber(1e9)).toBe('1B');
      expect(formatCompactNumber(1.2e9)).toBe('1.2B');
    });
  });
});
