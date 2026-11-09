import type { Timeline } from './timeline.ts';

export interface FlagStatement {
  item: string;
  file: string;
  rank: 'preferred' | 'normal';
  start?: string;
  end?: string;
}

export interface FlagFile {
  url: string;
  sha1: string;
  license: string;
  artist: string;
}

/** data/flags.json: the reviewed flag of each country over time, as Commons file names. */
export type FlagTimelines = Record<string, Timeline<{ file: string }>>;

/** Public domain, CC0, CC BY, CC BY-SA and governments' open licences; never NC or ND. */
const FREE_LICENSE = /^(?:pd|cc0|cc-by(?:-sa)?-\d|ogl-[a-z]+ \d)/i;

export function isFreeLicense(license: string): boolean {
  return FREE_LICENSE.test(license);
}
