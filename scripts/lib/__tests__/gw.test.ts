import { describe, expect, it } from 'vitest';
import { parseGwStates, toGwStatesCsv } from '../gw.ts';

const LIST = [
  '260\tGFR\tGerman Federal Republic\t21:09:1949\t31:12:2017',
  '265\tGDR\tGerman Democratic Republic\t05:10:1949\t02:10:1990',
  '',
].join('\r\n');

describe('parseGwStates', () => {
  it('reads sovereignty intervals with an exclusive end', () => {
    expect(parseGwStates(LIST, { micro: false })).toEqual([
      { gwcode: 260, name: 'German Federal Republic', from: '1949-09-21', micro: false },
      { gwcode: 265, name: 'German Democratic Republic', from: '1949-10-05', to: '1990-10-03', micro: false },
    ]);
  });

  it('leaves states that last until the end of the list open-ended', () => {
    expect(parseGwStates(LIST, { micro: true })[0]).not.toHaveProperty('to');
  });

  it('keeps a state that returns as two intervals', () => {
    const list = '317\tSLO\tSlovakia\t14:03:1939\t08:05:1945\r\n317\tSLO\tSlovakia\t01:01:1993\t31:12:2017\r\n';
    expect(parseGwStates(list, { micro: false }).map(({ from, to }) => [from, to])).toEqual([
      ['1939-03-14', '1945-05-09'],
      ['1993-01-01', undefined],
    ]);
  });
});

describe('toGwStatesCsv', () => {
  it('writes one row per interval, quoting names', () => {
    expect(toGwStatesCsv([
      { gwcode: 265, name: 'German Democratic Republic', from: '1949-10-05', to: '1990-10-03', micro: false },
      { gwcode: 221, name: 'Monaco', from: '1816-01-01', micro: true },
    ])).toBe('gwcode,name,from,to,micro\n265,"German Democratic Republic",1949-10-05,1990-10-03,false\n221,"Monaco",1816-01-01,,true\n');
  });
});
