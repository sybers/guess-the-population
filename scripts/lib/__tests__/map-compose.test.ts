import type { CodedFeature } from '../map-compose.ts';
import { describe, expect, it } from 'vitest';
import { composeHistoricalMap, coverage, simplify, windClockwise } from '../map-compose.ts';

function square(code: string, lon: number, lat: number, size = 10): CodedFeature {
  return {
    code,
    geometry: {
      type: 'Polygon',
      coordinates: [[[lon, lat], [lon + size, lat], [lon + size, lat + size], [lon, lat + size], [lon, lat]]],
    },
  };
}

const codes = (features: CodedFeature[]) => features.map(({ code }) => code).sort();

describe('coverage', () => {
  it('measures how much of each feature the cover hides', async () => {
    const result = await coverage([square('AAA', 0, 0), square('BBB', 40, 0)], [square('XXX', 5, -5, 20)]);
    expect(result.AAA).toBeCloseTo(0.5, 1);
    expect(result.BBB).toBe(0);
  });
});

describe('composeHistoricalMap', () => {
  const base = [square('ITA', 0, 0), square('SUN', 20, 0)];
  const graftSource = [
    square('ITA', 0, 0),
    square('SMR', 4, 4, 1),
    square('RUS', 20, 0),
    square('GRL', 40, 0),
    square('MCO', 60, 0, 1),
  ];

  it('keeps the base and grafts playable states it lacks, even inside another state', async () => {
    const map = await composeHistoricalMap({ base, graftSource, playable: ['ITA', 'SUN', 'SMR'] });
    expect(codes(map)).toContain('SMR');
    expect(codes(map)).toContain('ITA');
  });

  it('grafts land the base leaves uncovered as territories', async () => {
    const map = await composeHistoricalMap({ base, graftSource, playable: ['ITA', 'SUN'] });
    expect(codes(map)).toEqual(['GRL', 'ITA', 'MCO', 'SUN']);
  });

  it('never grafts land the base already draws under another code', async () => {
    const map = await composeHistoricalMap({ base, graftSource, playable: ['ITA', 'SUN'] });
    expect(codes(map)).not.toContain('RUS');
  });
});

describe('simplify', () => {
  it('keeps every shape, however small', async () => {
    const result = await simplify([square('BIG', 0, 0, 40), square('MCO', 60, 0, 0.01)], 10_000);
    expect(codes(result)).toEqual(['BIG', 'MCO']);
  });

  it('returns rings the globe can fill', async () => {
    const [{ geometry }] = await simplify([square('AAA', 0, 0)], 10_000);
    expect(windClockwise(geometry)).toEqual(geometry);
  });
});

describe('windClockwise', () => {
  const ccw = [[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]];
  const cw = [...ccw].reverse();

  it('turns outer rings clockwise and holes anticlockwise, as the globe fills d3-style', () => {
    expect(windClockwise({ type: 'Polygon', coordinates: [ccw, cw] })).toEqual({ type: 'Polygon', coordinates: [cw, ccw] });
  });

  it('leaves rings already wound that way alone', () => {
    expect(windClockwise({ type: 'MultiPolygon', coordinates: [[cw]] })).toEqual({ type: 'MultiPolygon', coordinates: [[cw]] });
  });
});
