/** A calendar day, `YYYY-MM-DD`; compares correctly as a string. */
export type IsoDate = string;

export interface Interval {
  from?: IsoDate;
  to?: IsoDate;
}

const CSHAPES_DATE = /^(\d{2})\.(\d{2})\.(\d{4}) (\d{2}):00:00$/;
const GW_DATE = /^(\d{2}):(\d{2}):(\d{4})$/;

function addDays(date: IsoDate, days: number): IsoDate {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

/** Sources give the last day an entity existed; intervals here end on the first day it no longer does. */
export function dayAfter(date: IsoDate): IsoDate {
  return addDays(date, 1);
}

/**
 * CShapes exports dates as local midnight in Zurich converted to UTC, so 1 January shows
 * as "31.12.1885 23:00:00". Any hour from 12:00 onwards belongs to the next calendar day.
 */
export function parseCshapesDate(value: string): IsoDate {
  const match = CSHAPES_DATE.exec(value);
  if (!match)
    throw new Error(`unexpected CShapes date "${value}"`);
  const [, day, month, year, hour] = match;
  const date = `${year}-${month}-${day}`;
  return Number(hour) >= 12 ? addDays(date, 1) : date;
}

export function parseGwDate(value: string): IsoDate {
  const match = GW_DATE.exec(value);
  if (!match)
    throw new Error(`unexpected Gleditsch-Ward date "${value}"`);
  const [, day, month, year] = match;
  return `${year}-${month}-${day}`;
}

/** Populations, borders, names and flags of a year are all taken on 1 July, the WPP reference date. */
export function referenceDate(year: number): IsoDate {
  return `${year}-07-01`;
}

export function inForce({ from, to }: Interval, date: IsoDate): boolean {
  return (!from || from <= date) && (!to || date < to);
}
