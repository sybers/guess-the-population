import type { ViteSSGContext } from 'vite-ssg';

export type UserModule = (ctx: ViteSSGContext<false>) => void;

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
