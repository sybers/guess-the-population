import type { Dated } from './timeline.ts';
import { parseCsvLine } from './csv.ts';
import { referenceDate } from './dates.ts';
import { valueAt } from './timeline.ts';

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

export interface SuccessorPart {
  wpp: string;
  /** Takes only this share of the WPP area, anchored in `PopulationAnchor`s of that name. */
  share?: string;
  /** Takes what the share leaves: West Germany is the German total minus East Germany. */
  complement?: boolean;
}

export type Successors = Dated<{ code: string; parts: SuccessorPart[] }>[];

/** A published count for part of an area WPP only reports as a whole. */
export interface PopulationAnchor {
  share: string;
  year: number;
  population: number;
}

/** The share at each anchor, relative to the WPP whole that year; linear between anchors, held outside them. */
function shareAt(name: string, wholeCode: string, year: number, rows: PopulationRow[], anchors: PopulationAnchor[]): number | undefined {
  const points = anchors
    .filter(anchor => anchor.share === name)
    .map((anchor) => {
      const whole = populationAt(rows, wholeCode, anchor.year);
      if (whole === undefined)
        throw new Error(`no WPP ${wholeCode} population in ${anchor.year} to anchor the ${name} share`);
      return { year: anchor.year, share: anchor.population / whole };
    })
    .sort((a, b) => a.year - b.year);
  const [first, last] = [points.at(0), points.at(-1)];
  if (!first || !last)
    return undefined;

  if (year <= first.year)
    return first.share;
  if (year >= last.year)
    return last.share;
  const after = points.findIndex(point => point.year >= year);
  const [a, b] = [points[after - 1], points[after]];
  return a.share + ((b.share - a.share) * (year - a.year)) / (b.year - a.year);
}

export function populationOf(code: string, year: number, { rows, successors, anchors }: {
  rows: PopulationRow[];
  successors: Successors;
  anchors: PopulationAnchor[];
}): number | undefined {
  const rule = valueAt(successors.filter(entry => entry.code === code), referenceDate(year));
  if (!rule)
    return populationAt(rows, code, year);

  let total = 0;
  for (const { wpp, share, complement } of rule.parts) {
    const whole = populationAt(rows, wpp, year);
    if (whole === undefined)
      return undefined;
    if (!share) {
      total += whole;
      continue;
    }
    const fraction = shareAt(share, wpp, year, rows, anchors);
    if (fraction === undefined)
      throw new Error(`${code}: no anchors for the ${share} share in data/sources/population-anchors.csv`);
    total += Math.round(whole * (complement ? 1 - fraction : fraction));
  }
  return total;
}
