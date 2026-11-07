import { describe, expect, it } from 'vitest';
import { MAX_POPULATION, MIN_POPULATION, scalePopulation, snapPopulation, stepPopulation } from '../population-scale';

describe('population-scale.ts', () => {
  describe('snapPopulation()', () => {
    it('rounds to three significant digits', () => {
      expect(snapPopulation(67_412_345)).toBe(67_400_000);
      expect(snapPopulation(812_499)).toBe(812_000);
      expect(snapPopulation(999_600)).toBe(1_000_000);
    });

    it('clamps to the ruler bounds', () => {
      expect(snapPopulation(3)).toBe(MIN_POPULATION);
      expect(snapPopulation(9e9)).toBe(MAX_POPULATION);
    });
  });

  describe('stepPopulation()', () => {
    it('moves by one notch of three significant digits', () => {
      expect(stepPopulation(67_400_000, 1)).toBe(67_500_000);
      expect(stepPopulation(67_400_000, -1)).toBe(67_300_000);
    });

    it('crosses powers of ten without skipping notches', () => {
      expect(stepPopulation(99_900_000, 1)).toBe(100_000_000);
      expect(stepPopulation(100_000_000, 1)).toBe(101_000_000);
      expect(stepPopulation(100_000_000, -1)).toBe(99_900_000);
    });

    it('moves to the neighbouring coarse notch with fewer digits', () => {
      expect(stepPopulation(67_400_000, 1, 2)).toBe(68_000_000);
      expect(stepPopulation(67_400_000, -1, 2)).toBe(67_000_000);
      expect(stepPopulation(67_000_000, -1, 2)).toBe(66_000_000);
      expect(stepPopulation(100_000_000, -1, 2)).toBe(99_000_000);
    });

    it('stops at the bounds', () => {
      expect(stepPopulation(MIN_POPULATION, -1)).toBe(MIN_POPULATION);
      expect(stepPopulation(MAX_POPULATION, 1)).toBe(MAX_POPULATION);
    });
  });

  describe('scalePopulation()', () => {
    it('multiplies then snaps and clamps', () => {
      expect(scalePopulation(67_400_000, 10)).toBe(674_000_000);
      expect(scalePopulation(1_000_000_000, 10)).toBe(MAX_POPULATION);
      expect(scalePopulation(450, 1 / 10)).toBe(MIN_POPULATION);
    });
  });
});
