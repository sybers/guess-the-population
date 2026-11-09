import type { WorldMap, YearData } from '../src/types.ts';
import type { CshapesCodes, CshapesProperties } from './lib/cshapes.ts';
import type { FlagFile, FlagTimelines } from './lib/flags.ts';
import type { CodedFeature } from './lib/map-compose.ts';
import type { PopulationAnchor, Successors } from './lib/population.ts';
import type { Dated } from './lib/timeline.ts';
import type { NaturalEarthFeature } from './lib/world-map.ts';
import type { Names } from './lib/year.ts';
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { cshapesCode, cshapesPeriod } from './lib/cshapes.ts';
import { parseCsvLine } from './lib/csv.ts';
import { inForce, referenceDate } from './lib/dates.ts';
import { get } from './lib/http.ts';
import { composeHistoricalMap, simplify } from './lib/map-compose.ts';
import { parsePopulationCsv } from './lib/population.ts';
import { ensureIntrinsicSize } from './lib/svg.ts';
import { codesAt, valueAt } from './lib/timeline.ts';
import { buildWorldMap, featureCode } from './lib/world-map.ts';
import { selectYear } from './lib/year.ts';

const ROOT = path.join(import.meta.dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const SOURCES_DIR = path.join(DATA_DIR, 'sources');
const ASSETS_DIR = path.join(ROOT, 'src', 'assets');
const YEARS_DIR = path.join(ASSETS_DIR, 'years');
const MAPS_DIR = path.join(ASSETS_DIR, 'maps');
const FLAGS_DIR = path.join(ROOT, 'public', 'flags');
const CACHE_DIR = path.join(DATA_DIR, '.cache');
const CSHAPES_FILE = path.join(CACHE_DIR, 'CShapes-2.0.geojson');
const FLAG_CACHE_DIR = path.join(CACHE_DIR, 'flags');

const NATURAL_EARTH_MAP = 'ne-50m';
/**
 * CShapes ends in 2019 and no sovereign state has appeared or vanished since South Sudan in
 * July 2011, so every year from 2015 shares today's Natural Earth borders.
 */
const FIRST_NATURAL_EARTH_YEAR = 2015;
const SIMPLIFY_INTERVAL_METERS = 10_000;
const YEAR_FILE = /^(\d{4})\.json$/;

const readJson = async <T>(file: string): Promise<T> => JSON.parse(await fs.readFile(file, 'utf8'));
const writeJson = (file: string, value: unknown) => fs.writeFile(file, `${JSON.stringify(value, null, 2)}\n`);
const exists = (file: string) => fs.access(file).then(() => true, () => false);

const years = process.argv.slice(2).map(Number);
if (years.length === 0 || !years.every(Number.isInteger))
  throw new Error('usage: build-year.ts <year>...');

for (const year of years) {
  if (await exists(path.join(YEARS_DIR, `${year}.json`)))
    throw new Error(`src/assets/years/${year}.json already exists: a published year never changes`);
}

const playable = await readJson<Dated<{ code: string }>[]>(path.join(DATA_DIR, 'playable.json'));
const flags = await readJson<FlagTimelines>(path.join(DATA_DIR, 'flags.json'));
const flagSources = await readJson<{ retrieved: string; files: Record<string, FlagFile> }>(path.join(SOURCES_DIR, 'wikidata-flags.json'));

const population = {
  rows: parsePopulationCsv(await fs.readFile(path.join(SOURCES_DIR, 'wpp2024-population.csv'), 'utf8')),
  successors: await readJson<Successors>(path.join(DATA_DIR, 'successors.json')),
  anchors: (await fs.readFile(path.join(SOURCES_DIR, 'population-anchors.csv'), 'utf8')).trim().split('\n').slice(1).map((line): PopulationAnchor => {
    const [share, year, people] = parseCsvLine(line);
    return { share, year: Number(year), population: Number(people) };
  }),
};

const naturalEarth = await simplify(
  (await readJson<{ features: NaturalEarthFeature[] }>(path.join(SOURCES_DIR, 'ne-50m-countries.geojson'))).features
    .map(({ properties, geometry }) => ({ code: featureCode(properties), geometry })),
  SIMPLIFY_INTERVAL_METERS,
);

let cshapes: { properties: CshapesProperties; geometry: CodedFeature['geometry'] }[] | undefined;
async function cshapesAt(date: string): Promise<CodedFeature[]> {
  if (!cshapes) {
    if (!(await exists(CSHAPES_FILE)))
      throw new Error('CShapes is not in data/.cache: run pnpm data:fetch first');
    cshapes = (await readJson<{ features: typeof cshapes }>(CSHAPES_FILE)).features;
  }
  const codes = await readJson<CshapesCodes>(path.join(DATA_DIR, 'cshapes-codes.json'));
  return cshapes!
    .filter(({ properties }) => inForce(cshapesPeriod(properties), date))
    .map(({ properties, geometry }) => ({ code: cshapesCode(codes, properties.gwcode, date), geometry }));
}

/** Years with the same borders share one map file, named after the first of them. */
async function storeMap(map: WorldMap, preferredId: string): Promise<string> {
  const contents = `${JSON.stringify(map)}\n`;
  await fs.mkdir(MAPS_DIR, { recursive: true });
  for (const file of await fs.readdir(MAPS_DIR)) {
    if (file.endsWith('.json') && await fs.readFile(path.join(MAPS_DIR, file), 'utf8') === contents)
      return path.basename(file, '.json');
  }
  await fs.writeFile(path.join(MAPS_DIR, `${preferredId}.json`), contents);
  return preferredId;
}

async function mapFor(year: number): Promise<{ id: string; map: WorldMap; borders: string }> {
  if (year >= FIRST_NATURAL_EARTH_YEAR) {
    const map = buildWorldMap(naturalEarth);
    return { id: await storeMap(map, NATURAL_EARTH_MAP), map, borders: 'Natural Earth 1:50m, v5.1.2' };
  }

  const date = referenceDate(year);
  const features = await composeHistoricalMap({
    base: await simplify(await cshapesAt(date), SIMPLIFY_INTERVAL_METERS),
    graftSource: naturalEarth,
    playable: codesAt(playable, date),
  });
  const map = buildWorldMap(features);
  return { id: await storeMap(map, `cshapes-${year}`), map, borders: 'CShapes 2.0, completed with Natural Earth 1:50m' };
}

/** Content-addressed, so a flag kept for decades is stored once across every year. */
async function storeFlag(file: FlagFile): Promise<string> {
  const cached = path.join(FLAG_CACHE_DIR, `${file.sha1}.svg`);
  const original = await fs.readFile(cached).catch(async () => {
    const downloaded = Buffer.from(await (await get(file.url)).arrayBuffer());
    await fs.mkdir(FLAG_CACHE_DIR, { recursive: true });
    await fs.writeFile(cached, downloaded);
    return downloaded;
  });
  const sha1 = createHash('sha1').update(original).digest('hex');
  if (sha1 !== file.sha1)
    throw new Error(`${file.url} has sha1 ${sha1}, expected ${file.sha1}`);

  const svg = ensureIntrinsicSize(original.toString('utf8'));
  const name = `${createHash('sha256').update(svg).digest('hex').slice(0, 12)}.svg`;
  const target = path.join(FLAGS_DIR, name);
  if (!(await exists(target)))
    await fs.writeFile(target, svg);
  return `flags/${name}`;
}

const names = await readJson<Names>(path.join(DATA_DIR, 'names.json'));
const checksumsFile = path.join(YEARS_DIR, 'checksums.json');
await fs.mkdir(FLAGS_DIR, { recursive: true });
await fs.mkdir(YEARS_DIR, { recursive: true });

for (const year of years) {
  const { id, map, borders } = await mapFor(year);
  const { countries: selections, errors } = selectYear({ year, playable, names, map, population, flags, flagFiles: flagSources.files });
  if (errors.length) {
    console.error(`${year}:\n${errors.join('\n')}`);
    process.exit(1);
  }

  const countries: YearData['countries'] = {};
  for (const [code, { name, population: people, flagFile }] of Object.entries(selections))
    countries[code] = { name, population: people, flag: await storeFlag(flagSources.files[flagFile]) };

  const data: YearData = {
    year,
    map: id,
    sources: {
      population: 'UN World Population Prospects 2024',
      flags: `Wikidata, retrieved ${flagSources.retrieved}`,
      borders,
    },
    countries,
  };
  const yearFile = path.join(YEARS_DIR, `${year}.json`);
  await writeJson(yearFile, data);

  const checksums = (await exists(checksumsFile)) ? await readJson<Record<string, string>>(checksumsFile) : {};
  checksums[`${year}.json`] = createHash('sha256').update(await fs.readFile(yearFile)).digest('hex');
  await writeJson(checksumsFile, Object.fromEntries(Object.entries(checksums).sort(([a], [b]) => a.localeCompare(b))));

  console.log(`${year}: ${Object.keys(countries).length} countries on ${id} (${Object.keys(map).length} features)`);
}

/** Every flag any published year shows, with what its licence asks us to credit. */
async function writeFlagCredits() {
  const used = new Set<string>();
  for (const file of await fs.readdir(YEARS_DIR)) {
    const match = YEAR_FILE.exec(file);
    if (!match)
      continue;
    const date = referenceDate(Number(match[1]));
    const { countries } = await readJson<YearData>(path.join(YEARS_DIR, file));
    for (const code of Object.keys(countries))
      used.add(valueAt(flags[code], date)!.file);
  }

  const credits = [...used].sort().map(file => ({
    file,
    page: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`,
    artist: flagSources.files[file].artist,
    license: flagSources.files[file].license,
  }));
  await writeJson(path.join(ASSETS_DIR, 'flag-credits.json'), credits);
}

await writeFlagCredits();
