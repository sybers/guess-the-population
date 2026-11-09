import type { YearInputs } from '../year.ts';
import { describe, expect, it } from 'vitest';
import { selectYear } from '../year.ts';

function inputs(overrides: Partial<YearInputs> = {}): YearInputs {
  return {
    year: 2026,
    playable: ['SYR'],
    names: { SYR: 'Syria' },
    map: { SYR: { code: 'SYR', coordinates: { lat: 35, lon: 38 }, geometry: { type: 'Polygon', coordinates: [] } } },
    population: [{ code: 'SYR', year: 2026, population: 26_472_497 }],
    flagStatements: {
      SYR: [
        { item: 'Q858', file: 'Flag of Syria (1980–2024).svg', rank: 'normal', start: '1980-03-29', end: '2024-12-08' },
        { item: 'Q858', file: 'Flag of Syria (2025-).svg', rank: 'preferred', start: '2024-12-08' },
      ],
    },
    flagFiles: {
      'Flag of Syria (1980–2024).svg': { url: 'https://example.test/a.svg', sha1: 'a', license: 'pd' },
      'Flag of Syria (2025-).svg': { url: 'https://example.test/b.svg', sha1: 'b', license: 'pd' },
    },
    flagOverrides: {},
    ...overrides,
  };
}

describe('selectYear', () => {
  it('takes the population and the flag of 1 July', () => {
    expect(selectYear(inputs())).toEqual({
      countries: { SYR: { name: 'Syria', population: 26_472_497, flagFile: 'Flag of Syria (2025-).svg' } },
      errors: [],
    });
    expect(selectYear(inputs({ year: 2024, population: [{ code: 'SYR', year: 2024, population: 24_672_760 }] })).countries.SYR.flagFile)
      .toBe('Flag of Syria (1980–2024).svg');
  });

  it('reports every missing input of every country at once', () => {
    const { countries, errors } = selectYear(inputs({ playable: ['SYR', 'XYZ'], names: {} }));
    expect(countries).toEqual({});
    expect(errors).toEqual([
      'SYR: no name in data/names.json',
      'XYZ: no name in data/names.json',
      'XYZ: no geometry on the map',
      'XYZ: no WPP population for 2026',
      'XYZ: no flag in force on 2026-07-01',
    ]);
  });

  it('refuses a flag that is not freely licensed', () => {
    const { errors } = selectYear(inputs({
      flagFiles: { 'Flag of Syria (2025-).svg': { url: 'https://example.test/b.svg', sha1: 'b', license: 'cc-by-nc-4.0' } },
    }));
    expect(errors).toEqual(['SYR: "Flag of Syria (2025-).svg" is licensed "cc-by-nc-4.0", which is not free']);
  });
});
