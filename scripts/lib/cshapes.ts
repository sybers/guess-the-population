import type { IsoDate } from './dates.ts';
import type { Dated } from './timeline.ts';
import { dayAfter, parseCshapesDate } from './dates.ts';
import { valueAt } from './timeline.ts';

export interface CshapesProperties {
  gwcode: number;
  cntry_name: string;
  gwsdate: string;
  gwedate: string;
}

export interface CshapesPeriod {
  gwcode: number;
  name: string;
  from: IsoDate;
  to?: IsoDate;
}

const DATASET_END = '2019-12-31';

export function cshapesPeriod({ gwcode, cntry_name, gwsdate, gwedate }: CshapesProperties): CshapesPeriod {
  const last = parseCshapesDate(gwedate);
  return {
    gwcode,
    name: cntry_name,
    from: parseCshapesDate(gwsdate),
    ...(last !== DATASET_END && { to: dayAfter(last) }),
  };
}

export type CshapesCodes = Dated<{ gwcode: number; code: string }>[];

export function cshapesCode(codes: CshapesCodes, gwcode: number, date: IsoDate): string {
  const entry = valueAt(codes.filter(candidate => candidate.gwcode === gwcode), date);
  if (!entry)
    throw new Error(`Gleditsch-Ward code ${gwcode} has no game code on ${date} in data/cshapes-codes.json`);
  return entry.code;
}
