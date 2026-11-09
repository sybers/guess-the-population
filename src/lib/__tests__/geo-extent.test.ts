import type { WorldMap } from '~/types';
import { describe, expect, it } from 'vitest';
import worldMap from '../../assets/maps/ne-50m.json';
import { geometryContains, greatCircleDeg, mainlandCentroid, mainlandExtentDeg, needsMarker, pickDemoCountry, zoomForExtent } from '../geo-extent';

const countries = worldMap as WorldMap;

function square(lon: number, lat: number, size: number) {
  return [[[lon, lat], [lon + size, lat], [lon + size, lat + size], [lon, lat + size], [lon, lat]]];
}

describe('mainlandExtentDeg', () => {
  it('measures a single polygon', () => {
    expect(mainlandExtentDeg({ type: 'Polygon', coordinates: square(0, 0, 10) })).toBeCloseTo(10, 0);
  });

  it('ignores smaller overseas polygons', () => {
    const geometry = { type: 'MultiPolygon' as const, coordinates: [square(0, 0, 10), square(-60, 0, 2)] };
    expect(mainlandExtentDeg(geometry)).toBeCloseTo(10, 0);
  });

  it('does not treat a landmass crossing the antimeridian as spanning the globe', () => {
    const crossing = [[[170, 60], [180, 60], [-170, 60], [-170, 65], [170, 65], [170, 60]]];
    expect(mainlandExtentDeg({ type: 'Polygon', coordinates: crossing })).toBeLessThan(20);
  });

  it('measures France by its mainland, not French Guiana', () => {
    expect(mainlandExtentDeg(countries.FRA.geometry)).toBeLessThan(15);
  });
});

describe('mainlandCentroid', () => {
  it('aims at mainland France, not French Guiana', () => {
    const { lat, lon } = mainlandCentroid(countries.FRA.geometry);
    expect(lat).toBeCloseTo(46.5, 0);
    expect(lon).toBeCloseTo(2.5, 0);
  });
});

describe('zoomForExtent', () => {
  it('keeps the default view for very large countries', () => {
    expect(zoomForExtent(120)).toBe(1);
  });

  it('flies closer to smaller countries', () => {
    expect(zoomForExtent(10)).toBeLessThan(zoomForExtent(40));
  });

  it('never flies closer than the floor, for microstates', () => {
    expect(zoomForExtent(0.1)).toBe(0.6);
  });
});

describe('geometryContains', () => {
  it('finds a point inside a polygon', () => {
    expect(geometryContains({ type: 'Polygon', coordinates: square(0, 0, 10) }, { lon: 5, lat: 5 })).toBe(true);
  });

  it('rejects a point outside', () => {
    expect(geometryContains({ type: 'Polygon', coordinates: square(0, 0, 10) }, { lon: 15, lat: 5 })).toBe(false);
  });

  it('rejects a point inside a hole', () => {
    const withHole = [square(0, 0, 10)[0], square(4, 4, 2)[0]];
    expect(geometryContains({ type: 'Polygon', coordinates: withHole }, { lon: 5, lat: 5 })).toBe(false);
  });

  it('finds Paris in France', () => {
    expect(geometryContains(countries.FRA.geometry, { lon: 2.35, lat: 48.85 })).toBe(true);
  });
});

describe('greatCircleDeg', () => {
  it('is 90 between the equator and a pole', () => {
    expect(greatCircleDeg({ lat: 0, lon: 0 }, { lat: 90, lon: 0 })).toBeCloseTo(90);
  });

  it('wraps around the antimeridian', () => {
    expect(greatCircleDeg({ lat: 0, lon: 179 }, { lat: 0, lon: -179 })).toBeCloseTo(2);
  });
});

describe('pickDemoCountry', () => {
  const candidates = [
    { code: 'NEAR', coordinates: { lat: 10, lon: 10 }, extentDeg: 10 },
    { code: 'FAR', coordinates: { lat: -60, lon: 150 }, extentDeg: 10 },
    { code: 'TINY', coordinates: { lat: 0, lon: 0 }, extentDeg: 0.5 },
    { code: 'RECENT', coordinates: { lat: 5, lon: 5 }, extentDeg: 10 },
  ];

  it('only picks readable countries near the facing point that were not shown recently', () => {
    expect(pickDemoCountry({ candidates, facing: { lat: 0, lon: 0 }, recent: ['RECENT'], random: () => 0.99 })).toBe('NEAR');
  });

  it('returns null when nothing qualifies, e.g. facing the open ocean', () => {
    expect(pickDemoCountry({ candidates, facing: { lat: 0, lon: -140 }, recent: [] })).toBeNull();
  });
});

describe('needsMarker', () => {
  it.each(['MCO', 'VAT', 'NRU', 'MLT', 'SGP'])('marks %s, too small to see', (code) => {
    expect(needsMarker(countries[code].geometry)).toBe(true);
  });

  it.each(['LUX', 'FRA', 'TTO'])('leaves %s, visible on its own', (code) => {
    expect(needsMarker(countries[code].geometry)).toBe(false);
  });
});
