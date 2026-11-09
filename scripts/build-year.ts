import type { WorldMap, YearData } from '../src/types.ts';
import type { FlagFile, FlagOverride, FlagStatement } from './lib/flags.ts';
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { get } from './lib/http.ts';
import { parsePopulationCsv } from './lib/population.ts';
import { ensureIntrinsicSize } from './lib/svg.ts';
import { buildWorldMap } from './lib/world-map.ts';
import { selectYear } from './lib/year.ts';

const ROOT = path.join(import.meta.dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const ASSETS_DIR = path.join(ROOT, 'src', 'assets');
const YEARS_DIR = path.join(ASSETS_DIR, 'years');
const MAPS_DIR = path.join(ASSETS_DIR, 'maps');
const FLAGS_DIR = path.join(ROOT, 'public', 'flags');

const MAP_ID = 'ne-110m';

const readJson = async <T>(file: string): Promise<T> => JSON.parse(await fs.readFile(file, 'utf8'));
const writeJson = (file: string, value: unknown) => fs.writeFile(file, `${JSON.stringify(value, null, 2)}\n`);
const exists = (file: string) => fs.access(file).then(() => true, () => false);

const year = Number(process.argv[2]);
if (!Number.isInteger(year))
  throw new Error('usage: build-year.ts <year>');

const yearFile = path.join(YEARS_DIR, `${year}.json`);
if (await exists(yearFile))
  throw new Error(`${path.relative(ROOT, yearFile)} already exists: a published year never changes`);

async function loadMap(): Promise<WorldMap> {
  const mapFile = path.join(MAPS_DIR, `${MAP_ID}.json`);
  if (await exists(mapFile))
    return readJson(mapFile);

  const { features } = await readJson<{ features: Parameters<typeof buildWorldMap>[0] }>(path.join(DATA_DIR, 'countries.geojson'));
  const map = buildWorldMap(features);
  await fs.mkdir(MAPS_DIR, { recursive: true });
  await fs.writeFile(mapFile, `${JSON.stringify(map)}\n`);
  return map;
}

/** Content-addressed, so a flag kept for decades is stored once across every year. */
async function storeFlag(file: FlagFile): Promise<string> {
  const original = Buffer.from(await (await get(file.url)).arrayBuffer());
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

const map = await loadMap();
const flagSources = await readJson<{ retrieved: string; statements: Record<string, FlagStatement[]>; files: Record<string, FlagFile> }>(
  path.join(DATA_DIR, 'sources', 'wikidata-flags.json'),
);

const { countries: selections, errors } = selectYear({
  year,
  playable: await readJson<string[]>(path.join(DATA_DIR, 'playable.json')),
  names: await readJson<Record<string, string>>(path.join(DATA_DIR, 'names.json')),
  map,
  population: parsePopulationCsv(await fs.readFile(path.join(DATA_DIR, 'sources', 'wpp2024-population.csv'), 'utf8')),
  flagStatements: flagSources.statements,
  flagFiles: flagSources.files,
  flagOverrides: await readJson<Record<string, FlagOverride>>(path.join(DATA_DIR, 'flag-overrides.json')),
});

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

await fs.mkdir(FLAGS_DIR, { recursive: true });
const countries: YearData['countries'] = {};
for (const [code, { name, population, flagFile }] of Object.entries(selections).sort(([a], [b]) => a.localeCompare(b)))
  countries[code] = { name, population, flag: await storeFlag(flagSources.files[flagFile]) };

const data: YearData = {
  year,
  map: MAP_ID,
  sources: {
    population: 'UN World Population Prospects 2024',
    flags: `Wikidata, retrieved ${flagSources.retrieved}`,
  },
  countries,
};

await fs.mkdir(YEARS_DIR, { recursive: true });
await writeJson(yearFile, data);

const checksumsFile = path.join(YEARS_DIR, 'checksums.json');
const checksums = (await exists(checksumsFile)) ? await readJson<Record<string, string>>(checksumsFile) : {};
checksums[`${year}.json`] = createHash('sha256').update(await fs.readFile(yearFile)).digest('hex');
await writeJson(checksumsFile, Object.fromEntries(Object.entries(checksums).sort(([a], [b]) => a.localeCompare(b))));

console.log(`${path.relative(ROOT, yearFile)}: ${Object.keys(countries).length} countries`);
