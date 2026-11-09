import type { CshapesProperties } from './lib/cshapes.ts';
import type { FlagFile, FlagStatement } from './lib/flags.ts';
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import { cshapesPeriod } from './lib/cshapes.ts';
import { parseGwStates, toGwStatesCsv } from './lib/gw.ts';
import { get, sleep } from './lib/http.ts';
import { extractWppPopulation, toPopulationCsv } from './lib/population.ts';

const DATA_DIR = path.join(import.meta.dirname, '..', 'data');
const SOURCES_DIR = path.join(DATA_DIR, 'sources');
const CACHE_DIR = path.join(DATA_DIR, '.cache');

const FILE_PREFIX = /^File:/;

const WPP_URL = 'https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/WPP2024_TotalPopulationBySex.csv.gz';
const WPP_SHA256 = '66b84489fd7875b62de9b40d960b803b8c8439367c98deab89c2f770970925b9';

const CSHAPES_URL = 'https://icr.ethz.ch/data/cshapes/CShapes-2.0.geojson';
const CSHAPES_SHA256 = '384b1ea90b9419f30a858d7ec237c85a22c60d1b35b5f85f215a1204f9989d42';

const NATURAL_EARTH_URL = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_admin_0_countries.geojson';
const NATURAL_EARTH_SHA256 = '3e458fc036ad0a66411f2c1e6cac49c5d7bfb81cb1123bc513b22511a2b7fdeb';
const NATURAL_EARTH_PROPERTIES = ['NAME', 'TYPE', 'SOVEREIGNT', 'SOV_A3', 'ADM0_A3', 'ISO_A3', 'WB_A3', 'SU_A3'];

const GW_LISTS = [
  { url: 'http://ksgleditsch.com/data/iisystem.dat', sha256: 'c9e559020492c246d2d7b60ac5b6fbd75ba1e681136be2212ed1444b0a28e067', micro: false },
  { url: 'http://ksgleditsch.com/data/microstatessystem.dat', sha256: '5a220717ca4fa27b69c4ef0670f9897438999ef5a08ee5e18dda84574e04b629', micro: true },
];

const sourceCodes: Record<string, { wpp?: string; wikidata?: string[] }>
  = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'source-codes.json'), 'utf8'));

const writeJson = (file: string, value: unknown) => fs.writeFile(file, `${JSON.stringify(value, null, 2)}\n`);

/** Downloads once into data/.cache, and refuses any file that differs from the pinned one. */
async function download(url: string, expectedSha256: string): Promise<Buffer> {
  const cached = path.join(CACHE_DIR, path.basename(new URL(url).pathname));
  const contents = await fs.readFile(cached).catch(async () => {
    const downloaded = Buffer.from(await (await get(url)).arrayBuffer());
    await fs.mkdir(CACHE_DIR, { recursive: true });
    await fs.writeFile(cached, downloaded);
    return downloaded;
  });

  const sha256 = createHash('sha256').update(contents).digest('hex');
  if (sha256 !== expectedSha256)
    throw new Error(`${url} has sha256 ${sha256}, expected ${expectedSha256}`);
  return contents;
}

async function fetchWpp() {
  const archive = await download(WPP_URL, WPP_SHA256);

  const wppToGame = Object.fromEntries(
    Object.entries(sourceCodes).flatMap(([code, { wpp }]) => (wpp ? [[wpp, code]] : [])),
  );
  const rows = extractWppPopulation(gunzipSync(archive).toString('utf8'), wppToGame);

  await fs.writeFile(path.join(SOURCES_DIR, 'wpp2024-population.csv'), toPopulationCsv(rows));
  await writeJson(path.join(SOURCES_DIR, 'wpp2024-population.meta.json'), {
    source: 'United Nations, Department of Economic and Social Affairs, Population Division. World Population Prospects 2024, medium variant, total population on 1 July.',
    license: 'CC BY 3.0 IGO',
    url: WPP_URL,
    sha256: WPP_SHA256,
  });

  console.log(`WPP: ${rows.length} country-years`);
}

/** The 25 MB GeoJSON stays in the cache; the committed index makes its periods reviewable. */
async function fetchCshapes() {
  const { features }: { features: { properties: CshapesProperties & { area: number } }[] }
    = JSON.parse((await download(CSHAPES_URL, CSHAPES_SHA256)).toString('utf8'));
  const rows = features
    .map(({ properties }) => ({ ...cshapesPeriod(properties), area: Math.round(properties.area) }))
    .sort((a, b) => a.gwcode - b.gwcode || a.from.localeCompare(b.from));

  const lines = rows.map(row => `${row.gwcode},"${row.name.replaceAll('"', '""')}",${row.from},${row.to ?? ''},${row.area}`);
  await fs.writeFile(path.join(SOURCES_DIR, 'cshapes-index.csv'), `gwcode,name,from,to,area\n${lines.join('\n')}\n`);
  await writeJson(path.join(SOURCES_DIR, 'cshapes.meta.json'), {
    source: 'Schvitz, G., Girardin, L., Rüegger, S., Weidmann, N. B., Cederman, L.-E., & Gleditsch, K. S. (2022). Mapping the International System, 1886-2019: The CShapes 2.0 Dataset. Journal of Conflict Resolution, 66(1), 144-161.',
    license: 'CC BY-NC-SA 4.0',
    url: CSHAPES_URL,
    sha256: CSHAPES_SHA256,
  });

  console.log(`CShapes: ${rows.length} country-periods`);
}

async function fetchNaturalEarth() {
  const collection = JSON.parse((await download(NATURAL_EARTH_URL, NATURAL_EARTH_SHA256)).toString('utf8'));
  const features = collection.features.map(({ properties, geometry }: { properties: Record<string, unknown>; geometry: unknown }) => ({
    type: 'Feature',
    properties: Object.fromEntries(NATURAL_EARTH_PROPERTIES.map(key => [key, properties[key]])),
    geometry,
  }));

  await fs.writeFile(path.join(SOURCES_DIR, 'ne-50m-countries.geojson'), `${JSON.stringify({ type: 'FeatureCollection', features })}\n`);
  await writeJson(path.join(SOURCES_DIR, 'ne-50m-countries.meta.json'), {
    source: 'Natural Earth 1:50m Cultural Vectors, Admin 0 – Countries, v5.1.2.',
    license: 'Public domain',
    url: NATURAL_EARTH_URL,
    sha256: NATURAL_EARTH_SHA256,
  });

  console.log(`Natural Earth: ${features.length} features`);
}

async function fetchGwStates() {
  const states = [];
  for (const { url, sha256, micro } of GW_LISTS)
    states.push(...parseGwStates(new TextDecoder('latin1').decode(await download(url, sha256)), { micro }));
  states.sort((a, b) => a.gwcode - b.gwcode || a.from.localeCompare(b.from));

  await fs.writeFile(path.join(SOURCES_DIR, 'gw-states.csv'), toGwStatesCsv(states));
  await writeJson(path.join(SOURCES_DIR, 'gw-states.meta.json'), {
    source: 'Gleditsch, K. S., & Ward, M. D. (1999). A revised list of independent states since the congress of Vienna. International Interactions, 25(4), 393-413. Independent states and microstates lists.',
    urls: GW_LISTS.map(({ url }) => url),
    sha256: GW_LISTS.map(({ sha256 }) => sha256),
  });

  console.log(`Gleditsch-Ward: ${states.length} state periods`);
}

interface SparqlBinding { [name: string]: { value: string } | undefined }

const HTML_TAG = /<[^>]*>/g;
const WHITESPACE = /\s+/g;

/** Commons returns the author as an HTML fragment, often a link to a user page. */
function plainText(html: string): string {
  return html.replace(HTML_TAG, '').replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#039;', '\'').replace(WHITESPACE, ' ').trim();
}

function commonsFileName(filePathUrl: string): string {
  return decodeURIComponent(filePathUrl.split('/Special:FilePath/')[1]);
}

async function fetchFlagStatements(): Promise<Record<string, FlagStatement[]>> {
  const explicitItems = Object.entries(sourceCodes)
    .flatMap(([code, { wikidata = [] }]) => wikidata.map(item => `(wd:${item} "${code}")`))
    .join(' ');
  const query = `
    SELECT ?item ?code ?flag ?rank ?start ?end WHERE {
      { ?item wdt:P298 ?code . } UNION { VALUES (?item ?code) { ${explicitItems} } }
      ?item p:P41 ?statement .
      ?statement ps:P41 ?flag ; wikibase:rank ?rank .
      FILTER(?rank != wikibase:DeprecatedRank)
      OPTIONAL { ?statement pq:P580 ?start }
      OPTIONAL { ?statement pq:P582 ?end }
    }`;

  const response = await get('https://query.wikidata.org/sparql', {
    method: 'POST',
    headers: { 'Accept': 'application/sparql-results+json', 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ query }),
  });
  const bindings: SparqlBinding[] = (await response.json()).results.bindings;

  const statements: Record<string, FlagStatement[]> = {};
  for (const binding of bindings) {
    const code = binding.code!.value;
    (statements[code] ??= []).push({
      item: binding.item!.value.split('/').pop()!,
      file: commonsFileName(binding.flag!.value),
      rank: binding.rank!.value.endsWith('PreferredRank') ? 'preferred' : 'normal',
      ...(binding.start && { start: binding.start.value.slice(0, 10) }),
      ...(binding.end && { end: binding.end.value.slice(0, 10) }),
    });
  }

  const sorted: Record<string, FlagStatement[]> = {};
  for (const code of Object.keys(statements).sort()) {
    sorted[code] = statements[code].sort((a, b) =>
      (a.start ?? '').localeCompare(b.start ?? '') || a.file.localeCompare(b.file) || a.item.localeCompare(b.item));
  }
  return sorted;
}

async function fetchFlagFiles(fileNames: string[]): Promise<Record<string, FlagFile>> {
  const files: Record<string, FlagFile> = {};
  const BATCH = 50;

  for (let i = 0; i < fileNames.length; i += BATCH) {
    if (i > 0)
      await sleep(1000);
    const titles = fileNames.slice(i, i + BATCH).map(name => `File:${name}`);
    const params = new URLSearchParams({
      action: 'query',
      format: 'json',
      formatversion: '2',
      prop: 'imageinfo',
      iiprop: 'url|sha1|extmetadata',
      iiextmetadatafilter: 'License|LicenseShortName|Artist',
      titles: titles.join('|'),
    });
    const { query } = await (await get(`https://commons.wikimedia.org/w/api.php?${params}`)).json();

    const requested = new Map<string, string>(titles.map(title => [title, title]));
    for (const { from, to } of query.normalized ?? [])
      requested.set(to, from);

    for (const page of query.pages) {
      const info = page.imageinfo?.[0];
      if (!info)
        continue;
      const name = requested.get(page.title)!.replace(FILE_PREFIX, '');
      const url = new URL(info.url);
      url.search = '';
      files[name] = {
        url: url.toString(),
        sha1: info.sha1,
        license: info.extmetadata?.License?.value ?? info.extmetadata?.LicenseShortName?.value ?? '',
        artist: plainText(info.extmetadata?.Artist?.value ?? ''),
      };
    }
  }

  return Object.fromEntries(Object.entries(files).sort(([a], [b]) => a.localeCompare(b)));
}

async function fetchFlags() {
  const statements = await fetchFlagStatements();
  const timelines: Record<string, { file: string }[]> = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'flags.json'), 'utf8'));
  const fileNames = [...new Set([
    ...Object.values(statements).flat().map(statement => statement.file),
    ...Object.values(timelines).flat().map(entry => entry.file),
  ])];
  const files = await fetchFlagFiles(fileNames);

  await writeJson(path.join(SOURCES_DIR, 'wikidata-flags.json'), {
    retrieved: new Date().toISOString().slice(0, 10),
    statements,
    files,
  });

  console.log(`Wikidata: ${Object.keys(statements).length} countries, ${Object.keys(files).length}/${fileNames.length} Commons files`);
}

await fs.mkdir(SOURCES_DIR, { recursive: true });
await fetchWpp();
await fetchCshapes();
await fetchNaturalEarth();
await fetchGwStates();
await fetchFlags();
