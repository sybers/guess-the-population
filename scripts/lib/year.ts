import type { WorldMap } from '../../src/types.ts';
import type { FlagFile, FlagTimelines } from './flags.ts';
import type { PopulationAnchor, PopulationRow, Successors } from './population.ts';
import type { Dated, Timeline } from './timeline.ts';
import { referenceDate } from './dates.ts';
import { isFreeLicense } from './flags.ts';
import { populationOf } from './population.ts';
import { codesAt, valueAt } from './timeline.ts';

/** data/names.json: a name that never changed is written as itself. */
export type Names = Record<string, string | Timeline<{ name: string }>>;

export interface YearInputs {
  year: number;
  playable: Dated<{ code: string }>[];
  names: Names;
  map: WorldMap;
  population: { rows: PopulationRow[]; successors: Successors; anchors: PopulationAnchor[] };
  flags: FlagTimelines;
  flagFiles: Record<string, FlagFile>;
}

export interface YearSelection {
  name: string;
  population: number;
  flagFile: string;
}

export function nameAt(names: Names, code: string, date: string): string | undefined {
  const entry = names[code];
  return typeof entry === 'string' ? entry : entry && valueAt(entry, date)?.name;
}

export function selectYear(inputs: YearInputs): { countries: Record<string, YearSelection>; errors: string[] } {
  const date = referenceDate(inputs.year);
  const countries: Record<string, YearSelection> = {};
  const errors: string[] = [];

  for (const code of codesAt(inputs.playable, date)) {
    const fail = (message: string) => errors.push(`${code}: ${message}`);

    const name = nameAt(inputs.names, code, date);
    if (!name)
      fail('no name in data/names.json');
    if (!inputs.map[code])
      fail('no geometry on the map');

    const population = populationOf(code, inputs.year, inputs.population);
    if (population === undefined)
      fail(`no WPP population for ${inputs.year}`);

    const flagFile = valueAt(inputs.flags[code] ?? [], date)?.file;
    if (!flagFile) {
      fail(`no flag in data/flags.json on ${date}`);
    }
    else {
      const file = inputs.flagFiles[flagFile];
      if (!file)
        fail(`no Commons metadata for "${flagFile}"`);
      else if (!isFreeLicense(file.license))
        fail(`"${flagFile}" is licensed "${file.license}", which is not free`);
    }

    if (name && population !== undefined && flagFile)
      countries[code] = { name, population, flagFile };
  }

  return { countries, errors };
}
