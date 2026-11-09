import type { WorldMap, YearData } from '~/types';

const YEAR_FILES = import.meta.glob<YearData>(['./*.json', '!./checksums.json'], { import: 'default' });
const MAP_FILES = import.meta.glob<WorldMap>('../maps/*.json', { import: 'default' });

const YEAR_FILE = /(\d{4})\.json$/;

export const AVAILABLE_YEARS = Object.keys(YEAR_FILES).map(file => Number(YEAR_FILE.exec(file)![1])).sort((a, b) => a - b);
const latest = AVAILABLE_YEARS.at(-1);
if (latest === undefined)
  throw new Error('no year dataset in src/assets/years');
export const LATEST_YEAR = latest;

const loads = new Map<string, Promise<unknown>>();

/** One request per file; a failed one is forgotten so the next call retries. */
function once<T>(key: string, load: () => Promise<T>): Promise<T> {
  let promise = loads.get(key) as Promise<T> | undefined;
  if (!promise) {
    promise = load();
    promise.catch(() => loads.delete(key));
    loads.set(key, promise);
  }
  return promise;
}

export function loadYear(year: number): Promise<YearData> {
  const load = YEAR_FILES[`./${year}.json`];
  if (!load)
    return Promise.reject(new Error(`no dataset for ${year}`));
  return once(`year:${year}`, load);
}

export function loadMap(id: string): Promise<WorldMap> {
  const load = MAP_FILES[`../maps/${id}.json`];
  if (!load)
    return Promise.reject(new Error(`no map "${id}"`));
  return once(`map:${id}`, load);
}

export async function loadYearWithMap(year: number): Promise<{ data: YearData; map: WorldMap }> {
  const data = await loadYear(year);
  return { data, map: await loadMap(data.map) };
}

/** Warms the years either side, so turning the wheel one notch swaps the globe without waiting. */
export function prefetchAround(year: number) {
  const index = AVAILABLE_YEARS.indexOf(year);
  for (const neighbour of [AVAILABLE_YEARS[index - 1], AVAILABLE_YEARS[index + 1]]) {
    if (neighbour !== undefined)
      loadYearWithMap(neighbour).catch(() => {});
  }
}
