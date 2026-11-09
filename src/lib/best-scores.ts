const KEY_PREFIX = 'gtp:best:';

function read(key: string): string | null {
  try {
    return globalThis.localStorage?.getItem(key) ?? null;
  }
  catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    globalThis.localStorage?.setItem(key, value);
  }
  catch {}
}

export interface GameKind {
  year: number;
  rounds: number;
}

function keyOf({ year, rounds }: GameKind): string {
  return `${KEY_PREFIX}${year}:${rounds}`;
}

export function getBestScore(kind: GameKind): number | null {
  const stored = Number.parseInt(read(keyOf(kind)) ?? '', 10);
  return Number.isFinite(stored) ? stored : null;
}

/** Records a finished game; a best is kept per year, whose answers differ, and per game length, since longer games score higher. */
export function recordScore(kind: GameKind, score: number): { isNewBest: boolean; previousBest: number | null } {
  const previousBest = getBestScore(kind);
  const isNewBest = previousBest === null || score > previousBest;
  if (isNewBest)
    write(keyOf(kind), String(score));
  return { isNewBest, previousBest };
}
