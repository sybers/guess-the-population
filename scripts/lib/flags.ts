export interface FlagStatement {
  item: string;
  file: string;
  rank: 'preferred' | 'normal';
  start?: string;
  end?: string;
}

export interface FlagFile {
  url: string;
  sha1: string;
  license: string;
}

export interface FlagOverride {
  ignore?: string[];
}

/**
 * The flag flown on `date` (YYYY-MM-DD). Wikidata keeps civil, state and war variants and
 * undated former flags as open-ended statements next to the national flag; the national flag
 * is the one ranked "preferred", so preferred statements win over normal ones.
 */
export function flagAt(statements: FlagStatement[], date: string, override: FlagOverride = {}): string {
  const live = statements.filter(statement =>
    !override.ignore?.includes(statement.file)
    && (!statement.start || statement.start <= date)
    && (!statement.end || statement.end > date));

  const preferred = live.filter(statement => statement.rank === 'preferred');
  const files = [...new Set((preferred.length ? preferred : live).map(statement => statement.file))];

  if (files.length === 0)
    throw new Error(`no flag in force on ${date}`);
  if (files.length > 1)
    throw new Error(`several flags in force on ${date}: ${files.join(', ')}`);

  return files[0];
}

/** Public domain, CC0, CC BY, CC BY-SA and governments' open licences; never NC or ND. */
const FREE_LICENSE = /^(?:pd|cc0|cc-by(?:-sa)?-\d|ogl-[a-z]+ \d)/i;

export function isFreeLicense(license: string): boolean {
  return FREE_LICENSE.test(license);
}
