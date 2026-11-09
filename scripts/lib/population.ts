import { parseCsvLine } from './csv.ts';

const BYTE_ORDER_MARK = /^\uFEFF/;
const LINE_BREAK = /\r?\n/;

export interface PopulationRow {
  code: string;
  year: number;
  population: number;
}

/**
 * Keeps the medium-variant total of every country or area. WPP publishes thousands of people;
 * `sourceCodes` maps a WPP ISO3 code to the game's code where they differ (Kosovo is XKX in WPP).
 */
export function extractWppPopulation(csv: string, sourceCodes: Record<string, string> = {}): PopulationRow[] {
  const [header, ...lines] = csv.replace(BYTE_ORDER_MARK, '').split(LINE_BREAK);
  const columns = parseCsvLine(header);
  const index = (name: string) => {
    const at = columns.indexOf(name);
    if (at === -1)
      throw new Error(`WPP CSV has no "${name}" column`);
    return at;
  };
  const iso3 = index('ISO3_code');
  const locType = index('LocTypeName');
  const variant = index('Variant');
  const time = index('Time');
  const popTotal = index('PopTotal');

  const rows: PopulationRow[] = [];
  for (const line of lines) {
    if (!line)
      continue;
    const fields = parseCsvLine(line);
    if (fields[locType] !== 'Country/Area' || fields[variant] !== 'Medium' || !fields[iso3])
      continue;
    rows.push({
      code: sourceCodes[fields[iso3]] ?? fields[iso3],
      year: Number(fields[time]),
      population: Math.round(Number(fields[popTotal]) * 1000),
    });
  }

  return rows.sort((a, b) => a.code.localeCompare(b.code) || a.year - b.year);
}

export function toPopulationCsv(rows: PopulationRow[]): string {
  return `code,year,population\n${rows.map(row => `${row.code},${row.year},${row.population}`).join('\n')}\n`;
}

export function parsePopulationCsv(csv: string): PopulationRow[] {
  return csv.trim().split('\n').slice(1).map((line) => {
    const [code, year, population] = line.split(',');
    return { code, year: Number(year), population: Number(population) };
  });
}

export function populationAt(rows: PopulationRow[], code: string, year: number): number | undefined {
  return rows.find(row => row.code === code && row.year === year)?.population;
}
