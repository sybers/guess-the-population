import { describe, expect, it } from 'vitest';
import { buildWorldMap, featureCode } from '../world-map.ts';

function square(lon: number, lat: number) {
  return {
    type: 'Polygon' as const,
    coordinates: [[[lon, lat], [lon + 2, lat], [lon + 2, lat + 2], [lon, lat + 2], [lon, lat]]],
  };
}

describe('featureCode', () => {
  it('falls back past Natural Earth placeholders', () => {
    expect(featureCode({ ISO_A3: 'SYR', WB_A3: 'SYR', SU_A3: 'SYR' })).toBe('SYR');
    expect(featureCode({ ISO_A3: '-99', WB_A3: '-99', SU_A3: 'KOS', NAME: 'Kosovo' })).toBe('KOS');
  });

  it('fails when no code applies', () => {
    expect(() => featureCode({ ISO_A3: '-99', WB_A3: '-99', SU_A3: '-99', NAME: 'Nowhere' })).toThrow('Nowhere');
  });
});

describe('buildWorldMap', () => {
  it('keys features by code and aims at their centre', () => {
    expect(buildWorldMap([{ properties: { ISO_A3: 'AAA' }, geometry: square(10, 20) }])).toEqual({
      AAA: { code: 'AAA', coordinates: { lat: 21, lon: 11 }, geometry: square(10, 20) },
    });
  });

  it('refuses two features with the same code', () => {
    const feature = { properties: { ISO_A3: 'AAA' }, geometry: square(0, 0) };
    expect(() => buildWorldMap([feature, feature])).toThrow('AAA');
  });

  it('centres a landmass that crosses the antimeridian on the right side', () => {
    const map = buildWorldMap([{
      properties: { ISO_A3: 'FJI' },
      geometry: { type: 'Polygon', coordinates: [[[179, -17], [-179, -17], [-179, -15], [179, -15], [179, -17]]] },
    }]);
    expect(map.FJI.coordinates).toEqual({ lat: -16, lon: 180 });
  });
});
