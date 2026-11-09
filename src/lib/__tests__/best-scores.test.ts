import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getBestScore, recordScore } from '../best-scores';

describe('best scores', () => {
  beforeEach(() => {
    const values = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => void values.set(key, value),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('has no best before the first game', () => {
    expect(getBestScore({ year: 2026, rounds: 10 })).toBeNull();
  });

  it('makes the first game a new best', () => {
    expect(recordScore({ year: 2026, rounds: 10 }, 12_000)).toEqual({ isNewBest: true, previousBest: null });
    expect(getBestScore({ year: 2026, rounds: 10 })).toBe(12_000);
  });

  it('keeps the higher score', () => {
    recordScore({ year: 2026, rounds: 10 }, 30_000);
    expect(recordScore({ year: 2026, rounds: 10 }, 20_000)).toEqual({ isNewBest: false, previousBest: 30_000 });
    expect(getBestScore({ year: 2026, rounds: 10 })).toBe(30_000);
  });

  it('does not count a tie as a new best', () => {
    recordScore({ year: 2026, rounds: 10 }, 30_000);
    expect(recordScore({ year: 2026, rounds: 10 }, 30_000).isNewBest).toBe(false);
  });

  it('tracks each game length separately', () => {
    recordScore({ year: 2026, rounds: 5 }, 20_000);
    expect(getBestScore({ year: 2026, rounds: 15 })).toBeNull();
  });

  it('tracks each year separately', () => {
    recordScore({ year: 2026, rounds: 10 }, 20_000);
    expect(getBestScore({ year: 2027, rounds: 10 })).toBeNull();
  });

  it('ignores bests recorded before games had a year', () => {
    localStorage.setItem('gtp:best:10', '40000');
    expect(getBestScore({ year: 2026, rounds: 10 })).toBeNull();
  });

  it('works without storage', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(recordScore({ year: 2026, rounds: 10 }, 1).isNewBest).toBe(true);
    expect(getBestScore({ year: 2026, rounds: 10 })).toBeNull();
  });
});
