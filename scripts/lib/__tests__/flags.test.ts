import type { FlagStatement } from '../flags.ts';
import { describe, expect, it } from 'vitest';
import { flagAt, isFreeLicense } from '../flags.ts';

const SYRIA: FlagStatement[] = [
  { item: 'Q858', file: 'Flag of Syria (1930–1958, 1961–1963).svg', rank: 'normal', start: '1961-09-28', end: '1963-03-08' },
  { item: 'Q858', file: 'Flag of Syria (1930–1958, 1961–1963).svg', rank: 'normal', start: '2011-03-15', end: '1963-03-08' },
  { item: 'Q858', file: 'Flag of Syria (1980–2024).svg', rank: 'normal', start: '1980-03-29', end: '2024-12-08' },
  { item: 'Q858', file: 'Flag of Syria (2025-).svg', rank: 'preferred', start: '2024-12-08' },
];

describe('flagAt', () => {
  it('picks the flag in force on the date', () => {
    expect(flagAt(SYRIA, '2024-07-01')).toBe('Flag of Syria (1980–2024).svg');
    expect(flagAt(SYRIA, '2026-07-01')).toBe('Flag of Syria (2025-).svg');
  });

  it('treats the end date as exclusive', () => {
    expect(flagAt(SYRIA, '2024-12-08')).toBe('Flag of Syria (2025-).svg');
  });

  it('never matches a statement that ends before it starts', () => {
    expect(flagAt(SYRIA, '2012-07-01')).toBe('Flag of Syria (1980–2024).svg');
  });

  it('prefers the preferred-rank statement over open-ended variants', () => {
    const switzerland: FlagStatement[] = [
      { item: 'Q39', file: 'Flag of Switzerland.svg', rank: 'preferred', start: '1889-12-12' },
      { item: 'Q39', file: 'Civil Ensign of Switzerland.svg', rank: 'normal' },
    ];
    expect(flagAt(switzerland, '2026-07-01')).toBe('Flag of Switzerland.svg');
  });

  it('skips ignored files', () => {
    const statements: FlagStatement[] = [
      { item: 'Q1', file: 'A.svg', rank: 'normal' },
      { item: 'Q1', file: 'B.svg', rank: 'normal' },
    ];
    expect(flagAt(statements, '2026-07-01', { ignore: ['B.svg'] })).toBe('A.svg');
  });

  it('fails when no flag or several flags are in force', () => {
    expect(() => flagAt([], '2026-07-01')).toThrow('no flag');
    expect(() => flagAt([
      { item: 'Q1', file: 'A.svg', rank: 'normal' },
      { item: 'Q1', file: 'B.svg', rank: 'normal' },
    ], '2026-07-01')).toThrow('several flags');
  });
});

describe('isFreeLicense', () => {
  it.each(['pd', 'cc0', 'cc-by-4.0', 'cc-by-sa-3.0', 'OGL-om 1.0'])('accepts %s', (license) => {
    expect(isFreeLicense(license)).toBe(true);
  });

  it.each(['', 'fair use', 'cc-by-nc-4.0', 'cc-by-nd-4.0'])('rejects "%s"', (license) => {
    expect(isFreeLicense(license)).toBe(false);
  });
});
