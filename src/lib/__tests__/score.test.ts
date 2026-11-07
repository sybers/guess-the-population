import { describe, expect, it } from 'vitest';
import { getScore } from '../score';

describe('score.ts', () => {
  describe('getScore()', () => {
    it('gives the maximum score for an exact guess', () => {
      expect(getScore({ guess: 4_300_220, population: 4_300_220 })).toBe(5000);
    });

    it('scores the squared accuracy ratio', () => {
      expect(getScore({ guess: 2_000_000, population: 1_000_000 })).toBe(1250);
      expect(getScore({ guess: 1_000_000, population: 10_000_000 })).toBe(50);
    });

    it('penalises over- and under-estimation by the same factor equally', () => {
      expect(getScore({ guess: 3e6, population: 1e6 })).toBe(getScore({ guess: 1e6, population: 3e6 }));
    });

    it('is independent of the order of magnitude', () => {
      expect(getScore({ guess: 1_100, population: 1_000 })).toBe(getScore({ guess: 1.1e9, population: 1e9 }));
    });
  });
});
