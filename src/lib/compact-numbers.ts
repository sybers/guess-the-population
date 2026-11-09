const THREE_SIGNIFICANT_DIGITS = { minimumSignificantDigits: 3, maximumSignificantDigits: 3 } as const;

const compactFormatter = Intl.NumberFormat('en', { notation: 'compact', ...THREE_SIGNIFICANT_DIGITS });
const longFormatter = Intl.NumberFormat('en', { notation: 'compact', compactDisplay: 'long', ...THREE_SIGNIFICANT_DIGITS });
const trimmedCompactFormatter = Intl.NumberFormat('en', { notation: 'compact', maximumSignificantDigits: 3 });

export function formatCompactNumber(value: number): string {
  return compactFormatter.format(value);
}

export function formatLongNumber(value: number): string {
  return longFormatter.format(value);
}

export function formatTrimmedCompactNumber(value: number): string {
  return trimmedCompactFormatter.format(value);
}
