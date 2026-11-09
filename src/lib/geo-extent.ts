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

function mainlandRing(geometry: CountryGeometry): Ring | undefined {
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  const outerRings = polygons.map(polygon => polygon[0]).filter(ring => ring?.length);
  if (outerRings.length === 0)
    return undefined;
  return outerRings.reduce((largest, ring) => (ringArea(ring) > ringArea(largest) ? ring : largest));
}

/** Area-weighted centre of a country's largest landmass, where the camera aims at it. */
export function mainlandCentroid(geometry: CountryGeometry): { lat: number; lon: number } {
  const mainland = mainlandRing(geometry);
  if (!mainland)
    throw new Error('geometry has no polygon');

  const longitudes = unwrapLongitudes(mainland.map(([lon]) => lon));
  let twiceArea = 0;
  let lonSum = 0;
  let latSum = 0;
  for (let i = 0, j = mainland.length - 1; i < mainland.length; j = i++) {
    const cross = longitudes[j] * mainland[i][1] - longitudes[i] * mainland[j][1];
    twiceArea += cross;
    lonSum += (longitudes[j] + longitudes[i]) * cross;
    latSum += (mainland[j][1] + mainland[i][1]) * cross;
  }
  const lon = lonSum / (3 * twiceArea);
  const lat = latSum / (3 * twiceArea);

  return { lat: round2(lat), lon: round2(lon > 180 ? lon - 360 : lon) };
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Angular size, in degrees, of a country's largest landmass: overseas territories
 * (French Guiana for France, Alaska for the USA) would otherwise inflate its extent.
 */
export function mainlandExtentDeg(geometry: CountryGeometry): number {
  const mainland = mainlandRing(geometry);
  if (!mainland)
    return 0;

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

function ringContains(ring: Ring, lon: number, lat: number): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi)
      inside = !inside;
  }
  return inside;
}

/** Below this extent a country is a few pixels across even at the closest zoom, so it needs a marker to be seen. */
const MARKER_BELOW_EXTENT = 0.5;

export function needsMarker(geometry: CountryGeometry): boolean {
  return mainlandExtentDeg(geometry) < MARKER_BELOW_EXTENT;
}

export function geometryContains(geometry: CountryGeometry, { lon, lat }: { lon: number; lat: number }): boolean {
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  return polygons.some(([outer, ...holes]) =>
    outer && ringContains(outer, lon, lat) && !holes.some(hole => ringContains(hole, lon, lat)));
}

export function greatCircleDeg(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const toRad = Math.PI / 180;
  const cos = Math.sin(a.lat * toRad) * Math.sin(b.lat * toRad)
    + Math.cos(a.lat * toRad) * Math.cos(b.lat * toRad) * Math.cos((a.lon - b.lon) * toRad);
  return Math.acos(Math.min(1, Math.max(-1, cos))) / toRad;
}

export interface DemoCandidate {
  code: string;
  coordinates: { lat: number; lon: number };
  extentDeg: number;
}

const DEMO_MAX_DISTANCE = 28;
const DEMO_MIN_EXTENT = 4;

/** A country readable from afar and close to where the globe faces, avoiding recent picks. */
export function pickDemoCountry({ candidates, facing, recent, random = Math.random }: {
  candidates: DemoCandidate[];
  facing: { lat: number; lon: number };
  recent: string[];
  random?: () => number;
}): string | null {
  const eligible = candidates.filter(candidate =>
    candidate.extentDeg >= DEMO_MIN_EXTENT
    && !recent.includes(candidate.code)
    && greatCircleDeg(candidate.coordinates, facing) <= DEMO_MAX_DISTANCE);
  if (eligible.length === 0)
    return null;
  return eligible[Math.floor(random() * eligible.length)].code;
}
