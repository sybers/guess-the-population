import { describe, expect, it } from 'vitest';
import { cshapesCode, cshapesPeriod } from '../cshapes.ts';

describe('cshapesPeriod', () => {
  it('turns inclusive CShapes dates into an exclusive interval', () => {
    expect(cshapesPeriod({ gwcode: 830, cntry_name: 'Singapore', gwsdate: '31.03.1946 23:00:00', gwedate: '30.12.1962 23:00:00' })).toEqual({
      gwcode: 830,
      name: 'Singapore',
      from: '1946-04-01',
      to: '1963-01-01',
    });
  });

  it('leaves periods that reach the end of the dataset open-ended', () => {
    expect(cshapesPeriod({ gwcode: 830, cntry_name: 'Singapore', gwsdate: '08.08.1965 23:00:00', gwedate: '30.12.2019 23:00:00' }))
      .not
      .toHaveProperty('to');
  });
});

describe('cshapesCode', () => {
  const codes = [
    { gwcode: 365, to: '1991-12-26', code: 'SUN' },
    { gwcode: 365, from: '1991-12-26', code: 'RUS' },
    { gwcode: 2, code: 'USA' },
  ];

  it('follows a Gleditsch-Ward code across a change of identity', () => {
    expect(cshapesCode(codes, 365, '1985-07-01')).toBe('SUN');
    expect(cshapesCode(codes, 365, '1995-07-01')).toBe('RUS');
  });

  it('fails on an unmapped code', () => {
    expect(() => cshapesCode(codes, 999, '1985-07-01')).toThrow('999');
  });
});
