import type { WorldMap } from '../../src/types.ts';
import type { FlagFile, FlagOverride, FlagStatement } from './flags.ts';
import type { PopulationRow } from './population.ts';
import { flagAt, isFreeLicense } from './flags.ts';
import { populationAt } from './population.ts';

export interface YearInputs {
  year: number;
  playable: string[];
  names: Record<string, string>;
  map: WorldMap;
  population: PopulationRow[];
  flagStatements: Record<string, FlagStatement[]>;
  flagFiles: Record<string, FlagFile>;
  flagOverrides: Record<string, FlagOverride>;
}

export interface YearSelection {
  name: string;
  population: number;
  flagFile: string;
}

/** Population and flag are both taken on 1 July, the reference date of WPP estimates. */
export function selectYear(inputs: YearInputs): { countries: Record<string, YearSelection>; errors: string[] } {
  const date = `${inputs.year}-07-01`;
  const countries: Record<string, YearSelection> = {};
  const errors: string[] = [];

  for (const code of inputs.playable) {
    const fail = (message: string) => errors.push(`${code}: ${message}`);

    const name = inputs.names[code];
    if (!name)
      fail('no name in data/names.json');
    if (!inputs.map[code])
      fail('no geometry on the map');

    const population = populationAt(inputs.population, code, inputs.year);
    if (population === undefined)
      fail(`no WPP population for ${inputs.year}`);

    let flagFile: string | undefined;
    try {
      flagFile = flagAt(inputs.flagStatements[code] ?? [], date, inputs.flagOverrides[code]);
      const file = inputs.flagFiles[flagFile];
      if (!file)
        fail(`no Commons metadata for "${flagFile}"`);
      else if (!isFreeLicense(file.license))
        fail(`"${flagFile}" is licensed "${file.license}", which is not free`);
    }
    catch (error) {
      fail((error as Error).message);
    }

    if (name && population !== undefined && flagFile)
      countries[code] = { name, population, flagFile };
  }

  return { countries, errors };
}
