import { describe, expect, it } from 'vitest';
import { getScore } from '../score';

describe('score.ts', () => {
  describe('getScore()', () => {
    it('the score is 5000 if the guess is the value of the country population', () => {
      expect(getScore({ guess: 4_300_220, population: 4_300_220 })).toBe(5000);
    });
  });
});
