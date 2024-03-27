const factors: Record<string, number> = {
  k: 1e3,
  m: 1e6,
  b: 1e9,
};

function unitToFactor(unit: string): number {
  return factors[unit.toLowerCase()] ?? Number.NaN;
}

const compactNumberRegex = /^\s*(\d+(?:\.\d+)?)\s*([a-zA-Z]?)\s*$/;
export function parseCompactNumber(value: string): number {
  const matches = compactNumberRegex.exec(value);
  if (!matches)
    return Number.NaN;

  const unit = matches[2] ?? null;

  return Number.parseFloat(matches[1]) * (unit ? unitToFactor(unit) : 1);
}

const formatter = Intl.NumberFormat('en', { notation: 'compact' });
export function formatCompactNumber(value: number): string {
  return formatter.format(value);
}
