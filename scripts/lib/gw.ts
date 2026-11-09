import type { IsoDate } from './dates.ts';
import { dayAfter, parseGwDate } from './dates.ts';

export interface GwState {
  gwcode: number;
  name: string;
  from: IsoDate;
  to?: IsoDate;
  micro: boolean;
}

/** The last day of the published lists; a state still sovereign then has no end. */
const LIST_END = '2017-12-31';

const LINE_BREAK = /\r?\n/;

export function parseGwStates(text: string, { micro }: { micro: boolean }): GwState[] {
  return text.split(LINE_BREAK).filter(Boolean).map((line) => {
    const [gwcode, , name, start, end] = line.split('\t');
    const last = parseGwDate(end.trim());
    return {
      gwcode: Number(gwcode),
      name: name.trim(),
      from: parseGwDate(start.trim()),
      ...(last !== LIST_END && { to: dayAfter(last) }),
      micro,
    };
  });
}

export function toGwStatesCsv(states: GwState[]): string {
  const rows = states.map(({ gwcode, name, from, to, micro }) => `${gwcode},"${name.replaceAll('"', '""')}",${from},${to ?? ''},${micro}`);
  return `gwcode,name,from,to,micro\n${rows.join('\n')}\n`;
}
