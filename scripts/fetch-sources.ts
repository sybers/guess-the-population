import type { FlagFile, FlagStatement } from './lib/flags.ts';
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import { get, sleep } from './lib/http.ts';
import { extractWppPopulation, toPopulationCsv } from './lib/population.ts';

const DATA_DIR = path.join(import.meta.dirname, '..', 'data');
const SOURCES_DIR = path.join(DATA_DIR, 'sources');
const CACHE_DIR = path.join(DATA_DIR, '.cache');

const FILE_PREFIX = /^File:/;

const WPP_URL = 'https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/WPP2024_TotalPopulationBySex.csv.gz';
const WPP_SHA256 = '66b84489fd7875b62de9b40d960b803b8c8439367c98deab89c2f770970925b9';

const sourceCodes: Record<string, { wpp?: string; wikidata?: string }>
  = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'source-codes.json'), 'utf8'));

async function fetchWpp() {
  const cached = path.join(CACHE_DIR, path.basename(new URL(WPP_URL).pathname));
  const archive = await fs.readFile(cached).catch(async () => {
    const downloaded = Buffer.from(await (await get(WPP_URL)).arrayBuffer());
    await fs.mkdir(CACHE_DIR, { recursive: true });
    await fs.writeFile(cached, downloaded);
    return downloaded;
  });

  const sha256 = createHash('sha256').update(archive).digest('hex');
  if (sha256 !== WPP_SHA256)
    throw new Error(`WPP archive sha256 is ${sha256}, expected ${WPP_SHA256}`);

  const wppToGame = Object.fromEntries(
    Object.entries(sourceCodes).flatMap(([code, { wpp }]) => (wpp ? [[wpp, code]] : [])),
  );
  const rows = extractWppPopulation(gunzipSync(archive).toString('utf8'), wppToGame);

  await fs.writeFile(path.join(SOURCES_DIR, 'wpp2024-population.csv'), toPopulationCsv(rows));
  await fs.writeFile(path.join(SOURCES_DIR, 'wpp2024-population.meta.json'), `${JSON.stringify({
    source: 'United Nations, Department of Economic and Social Affairs, Population Division. World Population Prospects 2024, medium variant, total population on 1 July.',
    license: 'CC BY 3.0 IGO',
    url: WPP_URL,
    sha256: WPP_SHA256,
  }, null, 2)}\n`);

  console.log(`WPP: ${rows.length} country-years`);
}

interface SparqlBinding { [name: string]: { value: string } | undefined }

function commonsFileName(filePathUrl: string): string {
  return decodeURIComponent(filePathUrl.split('/Special:FilePath/')[1]);
}

async function fetchFlagStatements(): Promise<Record<string, FlagStatement[]>> {
  const explicitItems = Object.entries(sourceCodes)
    .flatMap(([code, { wikidata }]) => (wikidata ? [`(wd:${wikidata} "${code}")`] : []))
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
      iiextmetadatafilter: 'License|LicenseShortName',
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
      files[name] = { url: url.toString(), sha1: info.sha1, license: info.extmetadata?.License?.value ?? info.extmetadata?.LicenseShortName?.value ?? '' };
    }
  }

  return Object.fromEntries(Object.entries(files).sort(([a], [b]) => a.localeCompare(b)));
}

async function fetchFlags() {
  const statements = await fetchFlagStatements();
  const fileNames = [...new Set(Object.values(statements).flat().map(statement => statement.file))];
  const files = await fetchFlagFiles(fileNames);

  await fs.writeFile(path.join(SOURCES_DIR, 'wikidata-flags.json'), `${JSON.stringify({
    retrieved: new Date().toISOString().slice(0, 10),
    statements,
    files,
  }, null, 2)}\n`);

  console.log(`Wikidata: ${Object.keys(statements).length} countries, ${Object.keys(files).length}/${fileNames.length} Commons files`);
}

await fs.mkdir(SOURCES_DIR, { recursive: true });
await fetchWpp();
await fetchFlags();
