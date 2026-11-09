import { describe, expect, it } from 'vitest';
import { ensureIntrinsicSize } from '../svg.ts';

describe('ensureIntrinsicSize', () => {
  it('leaves a sized SVG untouched', () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><path/></svg>';
    expect(ensureIntrinsicSize(svg)).toBe(svg);
  });

  it('sizes an SVG from its viewBox', () => {
    expect(ensureIntrinsicSize('<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 37 28"><path/></svg>'))
      .toBe('<?xml version="1.0"?>\n<svg width="37" height="28" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 37 28"><path/></svg>');
  });

  it('replaces percentage sizes', () => {
    expect(ensureIntrinsicSize('<svg width="100%" height="100%" viewBox="0,0,3,2"></svg>'))
      .toBe('<svg width="3" height="2" viewBox="0,0,3,2"></svg>');
  });

  it('fails without a size or a viewBox', () => {
    expect(() => ensureIntrinsicSize('<svg></svg>')).toThrow('viewBox');
  });
});
