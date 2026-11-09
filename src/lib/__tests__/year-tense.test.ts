import { describe, expect, it } from 'vitest';
import { isPastYear } from '../year-tense';

describe('isPastYear', () => {
  const now = new Date('2027-03-01T12:00:00Z');

  it('is past for any year before the current one, even the latest dataset', () => {
    expect(isPastYear(2026, now)).toBe(true);
    expect(isPastYear(1980, now)).toBe(true);
  });

  it('is present for the current year', () => {
    expect(isPastYear(2027, now)).toBe(false);
  });
});
