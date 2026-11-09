import type { WorldMap, YearData } from '~/types';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import playable from '../../../../data/playable.json';
import { referenceDate } from '../../../../scripts/lib/dates';
import { codesAt } from '../../../../scripts/lib/timeline';
import flagCredits from '../../flag-credits.json';
import checksums from '../checksums.json';

const YEARS_DIR = path.resolve(__dirname, '..');
const MAPS_DIR = path.resolve(__dirname, '../../maps');
const PUBLIC_DIR = path.resolve(__dirname, '../../../../public');

const yearFiles = fs.readdirSync(YEARS_DIR).filter(file => /^\d{4}\.json$/.test(file));
const readMap = (id: string): WorldMap => JSON.parse(fs.readFileSync(path.join(MAPS_DIR, `${id}.json`), 'utf8'));

describe.each(yearFiles)('%s', (file) => {
  const contents = fs.readFileSync(path.join(YEARS_DIR, file));
  const data: YearData = JSON.parse(contents.toString('utf8'));

  it('has not changed since it was published', () => {
    expect(createHash('sha256').update(contents).digest('hex')).toBe(checksums[file as keyof typeof checksums]);
  });

  it('covers exactly the states playable on 1 July of its year', () => {
    expect(Object.keys(data.countries).sort()).toEqual(codesAt(playable, referenceDate(data.year)));
  });

  it('places every country on its map', () => {
    const map = readMap(data.map);
    expect(Object.keys(data.countries).filter(code => !map[code])).toEqual([]);
  });

  it('ships a sized flag for every country', () => {
    for (const { flag } of Object.values(data.countries)) {
      const root = fs.readFileSync(path.join(PUBLIC_DIR, flag), 'utf8').match(/<svg\b[^>]*>/)?.[0] ?? '';
      expect(root, flag).toMatch(/\swidth="[^"%]+"/);
      expect(root, flag).toMatch(/\sheight="[^"%]+"/);
    }
  });
});

describe('flag credits', () => {
  it('state the licence of every flag', () => {
    expect(flagCredits.filter(({ license }) => !license)).toEqual([]);
  });
});
