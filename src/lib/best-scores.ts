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

export function getBestScore(rounds: number): number | null {
  const stored = Number.parseInt(read(`${KEY_PREFIX}${rounds}`) ?? '', 10);
  return Number.isFinite(stored) ? stored : null;
}

/** Records a finished game; a best is kept per game length since longer games score higher. */
export function recordScore(rounds: number, score: number): { isNewBest: boolean; previousBest: number | null } {
  const previousBest = getBestScore(rounds);
  const isNewBest = previousBest === null || score > previousBest;
  if (isNewBest)
    write(`${KEY_PREFIX}${rounds}`, String(score));
  return { isNewBest, previousBest };
}
