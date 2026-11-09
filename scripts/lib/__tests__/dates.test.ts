import { describe, expect, it } from 'vitest';
import { dayAfter, inForce, parseCshapesDate, parseGwDate, referenceDate } from '../dates.ts';

describe('parseCshapesDate', () => {
  it('reads CET midnight written in UTC as the calendar day that starts', () => {
    expect(parseCshapesDate('31.12.1885 23:00:00')).toBe('1886-01-01');
    expect(parseCshapesDate('08.08.1965 23:00:00')).toBe('1965-08-09');
  });

  it('reads CEST midnight as well', () => {
    expect(parseCshapesDate('30.06.1990 22:00:00')).toBe('1990-07-01');
  });

  it('rejects anything else', () => {
    expect(() => parseCshapesDate('1990-07-01')).toThrow('1990-07-01');
  });
});

describe('parseGwDate', () => {
  it('reads DD:MM:YYYY', () => {
    expect(parseGwDate('21:09:1949')).toBe('1949-09-21');
  });
});

describe('referenceDate', () => {
  it('is 1 July, the WPP reference date', () => {
    expect(referenceDate(1980)).toBe('1980-07-01');
  });
});

describe('inForce', () => {
  it('includes the start and excludes the end', () => {
    expect(inForce({ from: '1960-07-01' }, '1960-07-01')).toBe(true);
    expect(inForce({ from: '1960-07-02' }, '1960-07-01')).toBe(false);
    expect(inForce({ to: '1991-12-26' }, '1991-12-25')).toBe(true);
    expect(inForce({ to: '1991-12-26' }, '1991-12-26')).toBe(false);
  });

  it('treats a missing bound as open', () => {
    expect(inForce({}, '1950-07-01')).toBe(true);
  });
});

describe('dayAfter', () => {
  it('turns an inclusive end into an exclusive one', () => {
    expect(dayAfter('1990-10-02')).toBe('1990-10-03');
    expect(dayAfter('2019-12-31')).toBe('2020-01-01');
  });
});
