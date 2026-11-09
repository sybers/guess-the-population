import type { CountryGeometry } from '../../src/lib/geo-extent.ts';
import mapshaper from 'mapshaper';

export interface CodedFeature {
  code: string;
  geometry: CountryGeometry;
}

/** Below this share hidden by the base map, a Natural Earth feature is land the base map does not draw. */
const UNCOVERED_BELOW = 0.5;

type Ring = number[][];

function signedArea(ring: Ring): number {
  let sum = 0;
  for (let i = 0; i < ring.length - 1; i++)
    sum += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  return sum / 2;
}

function wind(rings: Ring[]): Ring[] {
  return rings.map((ring, index) => {
    const isOuter = index === 0;
    const isClockwise = signedArea(ring) < 0;
    return isOuter === isClockwise ? ring : [...ring].reverse();
  });
}

/**
 * mapshaper writes RFC 7946 rings (outer anticlockwise), but the globe follows d3, where an
 * anticlockwise outer ring means "everything but this shape" and fills the rest of the sphere.
 */
export function windClockwise(geometry: CountryGeometry): CountryGeometry {
  return geometry.type === 'Polygon'
    ? { type: 'Polygon', coordinates: wind(geometry.coordinates) }
    : { type: 'MultiPolygon', coordinates: geometry.coordinates.map(wind) };
}

function toCollection(features: CodedFeature[]) {
  return {
    type: 'FeatureCollection',
    features: features.map(({ code, geometry }) => ({ type: 'Feature', properties: { code }, geometry })),
  };
}

async function run(command: string, inputs: Record<string, CodedFeature[]>): Promise<{ properties: Record<string, any>; geometry: CountryGeometry | null }[]> {
  const files = Object.fromEntries(Object.entries(inputs).map(([name, features]) => [name, toCollection(features)]));
  const output = await mapshaper.applyCommands(`${command} -o out.json format=geojson`, files);
  return JSON.parse(output['out.json']).features;
}

/** Share of each feature's area that `cover` overlaps, by code. */
export async function coverage(features: CodedFeature[], cover: CodedFeature[]): Promise<Record<string, number>> {
  const before = await run('-i features.json -each "area=this.area"', { 'features.json': features });
  const after = await run('-i features.json -clip cover.json -each "area=this.area"', { 'features.json': features, 'cover.json': cover });

  const covered = new Map<string, number>();
  for (const { properties } of after)
    covered.set(properties.code, (covered.get(properties.code) ?? 0) + properties.area);
  return Object.fromEntries(before.map(({ properties }) => [properties.code, (covered.get(properties.code) ?? 0) / properties.area]));
}

/**
 * A historical map: the dated base, then every playable state the base lacks (microstates,
 * Palestine), then every land the base leaves empty (Greenland, Antarctica) as a territory.
 */
export async function composeHistoricalMap({ base, graftSource, playable }: {
  base: CodedFeature[];
  graftSource: CodedFeature[];
  playable: string[];
}): Promise<CodedFeature[]> {
  const drawn = new Set(base.map(({ code }) => code));
  const states = graftSource.filter(({ code }) => playable.includes(code) && !drawn.has(code));
  const others = graftSource.filter(({ code }) => !drawn.has(code) && !playable.includes(code));

  const covered = await coverage(others, base);
  const territories = others.filter(({ code }) => covered[code] < UNCOVERED_BELOW);
  return [...base, ...states, ...territories];
}

/** One tolerance in metres for every source, so historical and current maps share a level of detail. */
export async function simplify(features: CodedFeature[], intervalMeters: number): Promise<CodedFeature[]> {
  const result = await run(`-i features.json -simplify interval=${intervalMeters} keep-shapes -o precision=0.01`, { 'features.json': features });
  return result.map(({ properties, geometry }) => {
    if (!geometry)
      throw new Error(`${properties.code} vanished while simplifying`);
    return { code: properties.code, geometry: windClockwise(geometry) };
  });
}
