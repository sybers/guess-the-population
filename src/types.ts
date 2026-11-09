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
  sources: { population: string; flags: string };
  countries: Record<string, YearCountry>;
}

export type PlayableCountry = MapFeature & YearCountry;

export interface Country {
  name: string;
  code: string;
  population: number;
  flag: {
    svg: string;
    emoji: string;
  };
  maps: {
    googleMaps?: string;
    openStreetMaps?: string;
  };
  coordinates: { lat: number; lon: number };
  geo: {
    type: string;
    bbox: number[];
    geometry: unknown;
  };
}
