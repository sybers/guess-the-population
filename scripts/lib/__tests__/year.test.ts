import type { YearInputs } from '../year.ts';
import { describe, expect, it } from 'vitest';
import { selectYear } from '../year.ts';

const square = { type: 'Polygon' as const, coordinates: [] };

function inputs(overrides: Partial<YearInputs> = {}): YearInputs {
  return {
    year: 1985,
    playable: [{ code: 'SUN', from: '1922-12-30', to: '1991-12-26' }, { code: 'RUS', from: '1991-12-26' }, { code: 'DEU', from: '1949-09-21' }],
    names: { SUN: 'Soviet Union', RUS: 'Russia', DEU: [{ name: 'West Germany', to: '1990-10-03' }, { name: 'Germany', from: '1990-10-03' }] },
    map: {
      SUN: { code: 'SUN', coordinates: { lat: 60, lon: 90 }, geometry: square },
      DEU: { code: 'DEU', coordinates: { lat: 51, lon: 10 }, geometry: square },
    },
    population: {
      rows: [
        { code: 'RUS', year: 1985, population: 143_000_000 },
        { code: 'UKR', year: 1985, population: 51_000_000 },
        { code: 'DEU', year: 1985, population: 77_600_000 },
      ],
      successors: [
        { code: 'SUN', parts: [{ wpp: 'RUS' }, { wpp: 'UKR' }] },
        { code: 'DEU', to: '1990-10-03', parts: [{ wpp: 'DEU', share: 'DDR', complement: true }] },
      ],
      anchors: [{ share: 'DDR', year: 1985, population: 16_600_000 }],
    },
    flags: {
      SUN: [{ file: 'Flag of the Soviet Union.svg' }],
      DEU: [{ file: 'Flag of Germany.svg' }],
    },
    flagFiles: {
      'Flag of the Soviet Union.svg': { url: 'https://example.test/sun.svg', sha1: 'a', license: 'pd', artist: '' },
      'Flag of Germany.svg': { url: 'https://example.test/deu.svg', sha1: 'b', license: 'pd', artist: '' },
    },
    ...overrides,
  };
}

describe('selectYear', () => {
  it('plays the states, names, populations and flags of 1 July', () => {
    expect(selectYear(inputs())).toEqual({
      countries: {
        DEU: { name: 'West Germany', population: 61_000_000, flagFile: 'Flag of Germany.svg' },
        SUN: { name: 'Soviet Union', population: 194_000_000, flagFile: 'Flag of the Soviet Union.svg' },
      },
      errors: [],
    });
  });

  it('reports every missing input of every country at once', () => {
    const { countries, errors } = selectYear(inputs({ year: 1995, names: {} }));
    expect(countries).toEqual({});
    expect(errors).toEqual([
      'DEU: no name in data/names.json',
      'DEU: no WPP population for 1995',
      'RUS: no name in data/names.json',
      'RUS: no geometry on the map',
      'RUS: no WPP population for 1995',
      'RUS: no flag in data/flags.json on 1995-07-01',
    ]);
  });

  it('refuses a flag that is not freely licensed', () => {
    const { errors } = selectYear(inputs({
      flagFiles: { ...inputs().flagFiles, 'Flag of Germany.svg': { url: 'https://example.test/deu.svg', sha1: 'b', license: 'cc-by-nc-4.0', artist: '' } },
    }));
    expect(errors).toEqual(['DEU: "Flag of Germany.svg" is licensed "cc-by-nc-4.0", which is not free']);
  });
});
