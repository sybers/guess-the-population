import type { CountryGeometry } from '../../src/lib/geo-extent.ts';
import type { WorldMap } from '../../src/types.ts';
import type { CodedFeature } from './map-compose.ts';
import { mainlandCentroid } from '../../src/lib/geo-extent.ts';

export interface NaturalEarthFeature {
  properties: Record<string, string | number | null>;
  geometry: CountryGeometry;
}

/** Natural Earth writes "-99" where a code does not apply (Kosovo has no ISO_A3, so it falls back to SU_A3). */
export function featureCode(properties: NaturalEarthFeature['properties']): string {
  const code = [properties.ISO_A3, properties.WB_A3, properties.SU_A3]
    .find(value => typeof value === 'string' && value !== '-99');
  if (typeof code !== 'string')
    throw new Error(`feature "${properties.NAME}" has no usable code`);
  return code;
}

export function buildWorldMap(features: CodedFeature[]): WorldMap {
  const map: WorldMap = {};
  for (const { code, geometry } of [...features].sort((a, b) => a.code.localeCompare(b.code))) {
    if (map[code])
      throw new Error(`two features share the code ${code}`);
    map[code] = { code, coordinates: mainlandCentroid(geometry), geometry };
  }
  return map;
}
