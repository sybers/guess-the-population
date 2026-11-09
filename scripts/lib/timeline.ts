import type { Interval, IsoDate } from './dates.ts';
import { inForce } from './dates.ts';

/** A value that holds over an interval: a name, a flag, a sovereignty period. */
export type Dated<T> = T & Interval;

export type Timeline<T> = Dated<T>[];

export function valueAt<T>(timeline: Timeline<T>, date: IsoDate): Dated<T> | undefined {
  const live = timeline.filter(entry => inForce(entry, date));
  if (live.length > 1)
    throw new Error(`${live.length} entries in force on ${date}`);
  return live[0];
}

export function codesAt(entries: Dated<{ code: string }>[], date: IsoDate): string[] {
  return entries.filter(entry => inForce(entry, date)).map(({ code }) => code).sort();
}
