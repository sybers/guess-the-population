/** Follows the clock, not the newest dataset: in 2027, 2026 is the past even if it is still the latest year. */
export function isPastYear(year: number, now = new Date()): boolean {
  return year < now.getFullYear();
}
