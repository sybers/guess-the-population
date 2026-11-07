import { describe, expect, it } from 'vitest';
import { describeDeviation } from '../deviation';

describe('deviation.ts', () => {
  describe('describeDeviation()', () => {
    it('uses a percentage below a factor of two', () => {
      expect(describeDeviation({ guess: 145, population: 100 })).toEqual({ direction: 'high', label: '45% too high' });
      expect(describeDeviation({ guess: 88, population: 100 })).toEqual({ direction: 'low', label: '12% too low' });
    });

    it('uses a multiplier from a factor of two', () => {
      expect(describeDeviation({ guess: 320, population: 100 })).toEqual({ direction: 'high', label: '3.2× too high' });
      expect(describeDeviation({ guess: 100, population: 200 })).toEqual({ direction: 'low', label: '2× too low' });
      expect(describeDeviation({ guess: 100, population: 4_500 })).toEqual({ direction: 'low', label: '45× too low' });
      expect(describeDeviation({ guess: 100, population: 23_503_300 })).toEqual({ direction: 'low', label: '235K× too low' });
      expect(describeDeviation({ guess: 100, population: 23_503_300 })).toEqual({ direction: 'low', label: '235K× too low' });
    });

    it('calls a sub-percent guess spot on', () => {
      expect(describeDeviation({ guess: 67_400_000, population: 67_412_345 })).toEqual({ direction: 'exact', label: 'Spot on!' });
    });
  });
});
