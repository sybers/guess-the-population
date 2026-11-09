import type { CountryGeometry } from '../../src/lib/geo-extent.ts';
import type { WorldMap } from '../../src/types.ts';
import { mainlandCentroid } from '../../src/lib/geo-extent.ts';

interface GeoJsonFeature {
  properties: Record<string, string | number | null>;
  geometry: CountryGeometry;
}

/** Natural Earth writes "-99" where a code does not apply (Kosovo has no ISO_A3, so it falls back to SU_A3). */
export function featureCode(properties: GeoJsonFeature['properties']): string {
  const code = [properties.ISO_A3, properties.WB_A3, properties.SU_A3]
    .find(value => typeof value === 'string' && value !== '-99');
  if (typeof code !== 'string')
    throw new Error(`feature "${properties.NAME}" has no usable code`);
  return code;
}

export function buildWorldMap(features: GeoJsonFeature[]): WorldMap {
  const map: WorldMap = {};
  for (const { properties, geometry } of features) {
    const code = featureCode(properties);
    if (map[code])
      throw new Error(`two features share the code ${code}`);
    map[code] = { code, coordinates: mainlandCentroid(geometry), geometry };
  }
  return map;
}
