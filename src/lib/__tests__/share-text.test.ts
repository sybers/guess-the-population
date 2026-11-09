import { describe, expect, it } from 'vitest';
import { buildShareText } from '../share-text';

describe('buildShareText', () => {
  it('lists the year, the score, one square per round in order, and the link', () => {
    expect(buildShareText({ year: 2026, tones: ['great', 'close', 'off'], totalScore: 9210, url: 'https://example.test' })).toBe(
      'Guess the Population 2026 — 9,210 pts in 3 rounds\n🟩🟨🟥\nhttps://example.test',
    );
  });
});
