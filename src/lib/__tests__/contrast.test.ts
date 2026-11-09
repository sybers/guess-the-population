import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../contrast';

const WCAG_AA_NORMAL_TEXT = 4.5;
const CSS_COLOR_TOKEN = /--color-([\w-]+):\s*(#[0-9a-f]{6})/gi;

function readColorTokens(): Record<string, string> {
  const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/main.css'), 'utf8');
  return Object.fromEntries(Array.from(css.matchAll(CSS_COLOR_TOKEN), ([, name, value]) => [name, value]));
}

describe('contrastRatio', () => {
  it('is 21 for black on white', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21);
  });

  it('is symmetric', () => {
    expect(contrastRatio('#fffc4e', '#220d47')).toBeCloseTo(contrastRatio('#220d47', '#fffc4e'));
  });
});

describe('color tokens', () => {
  const tokens = readColorTokens();

  const textOnSurface: [text: string, surface: string][] = [
    ['text-heading', 'bg'],
    ['text-heading', 'bg-muted'],
    ['text-body', 'bg'],
    ['text-body', 'bg-muted'],
    ['text-body', 'shadow'],
    ['text-heading', 'surface'],
    ['text-body', 'surface'],
    ['primary', 'surface'],
    ['success', 'surface'],
    ['danger', 'surface'],
    ['primary', 'bg'],
    ['primary', 'bg-muted'],
    ['primary', 'shadow'],
    ['success', 'bg'],
    ['danger', 'bg'],
    ['on-primary', 'primary'],
    ['on-primary', 'success'],
  ];

  it.each(textOnSurface)('%s on %s meets WCAG AA', (text, surface) => {
    expect(tokens[text], `missing token --color-${text}`).toBeDefined();
    expect(tokens[surface], `missing token --color-${surface}`).toBeDefined();
    expect(contrastRatio(tokens[text], tokens[surface])).toBeGreaterThanOrEqual(WCAG_AA_NORMAL_TEXT);
  });
});
