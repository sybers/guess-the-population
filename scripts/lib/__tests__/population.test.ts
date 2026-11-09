import { describe, expect, it } from 'vitest';
import { extractWppPopulation, parsePopulationCsv, populationAt, toPopulationCsv } from '../population.ts';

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
