import { describe, expect, it } from 'vitest';
import { codesAt, valueAt } from '../timeline.ts';

const BURMA = [
  { name: 'Burma', to: '1989-06-18' },
  { name: 'Myanmar', from: '1989-06-18' },
];

describe('valueAt', () => {
  it('returns the entry in force on the date', () => {
    expect(valueAt(BURMA, '1985-07-01')?.name).toBe('Burma');
    expect(valueAt(BURMA, '1989-06-18')?.name).toBe('Myanmar');
  });

  it('returns undefined when nothing is in force', () => {
    expect(valueAt([{ name: 'Rhodesia', from: '1965-11-11', to: '1979-06-01' }], '1960-07-01')).toBeUndefined();
  });

  it('refuses overlapping entries', () => {
    expect(() => valueAt([{ name: 'A' }, { name: 'B', from: '1990-01-01' }], '1995-07-01')).toThrow('1995-07-01');
  });
});

describe('codesAt', () => {
  it('lists the codes in force on the date, sorted', () => {
    const playable = [
      { code: 'SUN', from: '1922-12-30', to: '1991-12-26' },
      { code: 'RUS', from: '1991-12-26' },
      { code: 'DEU', from: '1949-09-21' },
    ];
    expect(codesAt(playable, '1985-07-01')).toEqual(['DEU', 'SUN']);
    expect(codesAt(playable, '1995-07-01')).toEqual(['DEU', 'RUS']);
  });
});
