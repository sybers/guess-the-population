import { describe, expect, it } from 'vitest';
import { isFreeLicense } from '../flags.ts';

describe('isFreeLicense', () => {
  it.each(['pd', 'cc0', 'cc-by-4.0', 'cc-by-sa-3.0', 'OGL-om 1.0'])('accepts %s', (license) => {
    expect(isFreeLicense(license)).toBe(true);
  });

  it.each(['', 'fair use', 'cc-by-nc-4.0', 'cc-by-nd-4.0'])('rejects "%s"', (license) => {
    expect(isFreeLicense(license)).toBe(false);
  });
});
