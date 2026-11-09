import type { WorldMap, YearData } from '~/types';
import worldMap from '../maps/ne-110m.json';
import year2026 from './2026.json';

const YEARS: Record<number, YearData> = {
  2026: year2026 as YearData,
};

const MAPS: Record<string, WorldMap> = {
  'ne-110m': worldMap as WorldMap,
};

export const LATEST_YEAR = Math.max(...Object.keys(YEARS).map(Number));

export function getYear(year: number): YearData {
  const data = YEARS[year];
  if (!data)
    throw new Error(`no dataset for ${year}`);
  return data;
}

export function getMap(id: string): WorldMap {
  const map = MAPS[id];
  if (!map)
    throw new Error(`no map "${id}"`);
  return map;
}
