import { describe, expect, it } from 'vitest';
import countries from '../../assets/countries.json';
import { mainlandExtentDeg, zoomForExtent } from '../geo-extent';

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
    expect(mainlandExtentDeg(countries.FRA.geo.geometry as any)).toBeLessThan(15);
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
