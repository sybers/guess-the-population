import type { ViteSSGContext } from 'vite-ssg';
import type { CountryGeometry } from './lib/geo-extent';

export type UserModule = (ctx: ViteSSGContext<false>) => void;

export interface MapFeature {
  code: string;
  coordinates: { lat: number; lon: number };
  geometry: CountryGeometry;
}

export type WorldMap = Record<string, MapFeature>;

export interface YearCountry {
  name: string;
  population: number;
  flag: string;
}

export interface YearData {
  year: number;
  map: string;
  sources: { population: string; flags: string; borders: string };
  countries: Record<string, YearCountry>;
}

export type PlayableCountry = MapFeature & YearCountry;
