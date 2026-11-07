type Position = number[];
type Ring = Position[];
type PolygonCoordinates = Ring[];

export type CountryGeometry
  = | { type: 'Polygon'; coordinates: PolygonCoordinates }
    | { type: 'MultiPolygon'; coordinates: PolygonCoordinates[] };

function ringArea(ring: Ring): number {
  let area = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++)
    area += (ring[j][0] - ring[i][0]) * (ring[j][1] + ring[i][1]);
  return Math.abs(area / 2);
}

function unwrapLongitudes(longitudes: number[]): number[] {
  const min = Math.min(...longitudes);
  const max = Math.max(...longitudes);
  return max - min > 180 ? longitudes.map(lon => (lon < 0 ? lon + 360 : lon)) : longitudes;
}

/**
 * Angular size, in degrees, of a country's largest landmass: overseas territories
 * (French Guiana for France, Alaska for the USA) would otherwise inflate its extent.
 */
export function mainlandExtentDeg(geometry: CountryGeometry): number {
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  const outerRings = polygons.map(polygon => polygon[0]).filter(ring => ring?.length);
  if (outerRings.length === 0)
    return 0;

  const mainland = outerRings.reduce((largest, ring) => (ringArea(ring) > ringArea(largest) ? ring : largest));
  const longitudes = unwrapLongitudes(mainland.map(([lon]) => lon));
  const latitudes = mainland.map(([, lat]) => lat);

  const latSpan = Math.max(...latitudes) - Math.min(...latitudes);
  const midLat = (Math.max(...latitudes) + Math.min(...latitudes)) / 2;
  const lonSpan = (Math.max(...longitudes) - Math.min(...longitudes)) * Math.cos((midLat * Math.PI) / 180);

  return Math.max(latSpan, lonSpan);
}

const FULL_VIEW_EXTENT = 60;
const CLOSEST_ZOOM = 0.6;

/** Fraction of the default camera altitude to fly at so a country of this extent fills the view. */
export function zoomForExtent(extentDeg: number): number {
  return Math.min(1, Math.max(CLOSEST_ZOOM, extentDeg / FULL_VIEW_EXTENT));
}
