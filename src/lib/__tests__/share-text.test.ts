import { describe, expect, it } from 'vitest';
import { buildShareText } from '../share-text';

describe('buildShareText', () => {
  it('lists the score, one square per round in order, and the link', () => {
    expect(buildShareText({ tones: ['great', 'close', 'off'], totalScore: 9210, url: 'https://example.test' })).toBe(
      'Guess the Population — 9,210 pts in 3 rounds\n🟩🟨🟥\nhttps://example.test',
    );
  });
});
