const compactFormatter = Intl.NumberFormat('en', { notation: 'compact', maximumSignificantDigits: 3 });
const longFormatter = Intl.NumberFormat('en', { notation: 'compact', compactDisplay: 'long', maximumSignificantDigits: 3 });

export function formatCompactNumber(value: number): string {
  return compactFormatter.format(value);
}

export function formatLongNumber(value: number): string {
  return longFormatter.format(value);
}
