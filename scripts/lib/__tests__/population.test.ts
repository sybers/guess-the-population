import { describe, expect, it } from 'vitest';
import { extractWppPopulation, parsePopulationCsv, populationAt, populationOf, toPopulationCsv } from '../population.ts';

const WPP = [
  '﻿SortOrder,LocID,Notes,ISO3_code,ISO2_code,SDMX_code,LocTypeID,LocTypeName,ParentID,Location,VarID,Variant,Time,MidPeriod,PopMale,PopFemale,PopTotal,PopDensity',
  ',5507,,,,,,,,"ADB region: Central, West Asia",2,Medium,2026,2026.5,1,1,2,1',
  '179,760,,SYR,SY,760,4,Country/Area,922,Syrian Arab Republic,2,Medium,2026,2026.5,13259.637,13212.86,26472.497,144.099',
  '179,760,,SYR,SY,760,4,Country/Area,922,Syrian Arab Republic,3,High,2026,2026.5,13329.897,13279.878,26609.775,144.847',
  '219,412,23,XKX,XK,412,4,Country/Area,925,Kosovo (under UNSC res. 1244),2,Medium,2026,2026.5,800,866.992,1666.992,1',
  '',
].join('\n');

describe('extractWppPopulation', () => {
  it('keeps the medium variant of countries, in people rather than thousands', () => {
    expect(extractWppPopulation(WPP, { XKX: 'KSV' })).toEqual([
      { code: 'KSV', year: 2026, population: 1_666_992 },
      { code: 'SYR', year: 2026, population: 26_472_497 },
    ]);
  });

  it('round-trips through the committed CSV extract', () => {
    const rows = extractWppPopulation(WPP);
    expect(parsePopulationCsv(toPopulationCsv(rows))).toEqual(rows);
  });
});

describe('populationAt', () => {
  it('finds a country-year and nothing else', () => {
    const rows = extractWppPopulation(WPP);
    expect(populationAt(rows, 'SYR', 2026)).toBe(26_472_497);
    expect(populationAt(rows, 'SYR', 2025)).toBeUndefined();
  });
});

describe('populationOf', () => {
  const rows = [
    { code: 'DEU', year: 1980, population: 78_000_000 },
    { code: 'CZE', year: 1980, population: 10_000_000 },
    { code: 'SVK', year: 1980, population: 5_000_000 },
    { code: 'YEM', year: 1970, population: 6_000_000 },
    { code: 'YEM', year: 1973, population: 7_000_000 },
    { code: 'YEM', year: 1980, population: 8_000_000 },
    { code: 'YEM', year: 1988, population: 11_000_000 },
  ];
  const successors = [
    { code: 'CSK', parts: [{ wpp: 'CZE' }, { wpp: 'SVK' }] },
    { code: 'DDR', parts: [{ wpp: 'DEU', share: 'DDR' }] },
    { code: 'DEU', to: '1990-10-03', parts: [{ wpp: 'DEU', share: 'DDR', complement: true }] },
    { code: 'YMD', parts: [{ wpp: 'YEM', share: 'YMD' }] },
  ];
  const anchors = [
    { share: 'DDR', year: 1980, population: 16_380_000 },
    { share: 'YMD', year: 1973, population: 1_400_000 },
    { share: 'YMD', year: 1988, population: 2_750_000 },
  ];
  const at = (code: string, year: number) => populationOf(code, year, { rows, successors, anchors });

  it('reads WPP directly when no successor rule applies', () => {
    expect(at('CZE', 1980)).toBe(10_000_000);
  });

  it('sums the successors of a dissolved state', () => {
    expect(at('CSK', 1980)).toBe(15_000_000);
  });

  it('splits a country WPP only knows unified, the complement taking the rest', () => {
    expect(at('DDR', 1980)).toBe(16_380_000);
    expect(at('DEU', 1980)).toBe(61_620_000);
  });

  it('stops applying a rule after its interval', () => {
    expect(at('DEU', 1995)).toBeUndefined();
  });

  it('interpolates the share between anchors and holds it outside them', () => {
    expect(at('YMD', 1980)).toBe(Math.round(8_000_000 * (0.2 + (0.25 - 0.2) * 7 / 15)));
    expect(at('YMD', 1970)).toBe(1_200_000);
  });

  it('is undefined when a part has no WPP row', () => {
    expect(at('CSK', 1990)).toBeUndefined();
  });
});
