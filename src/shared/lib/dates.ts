const DAY_MS = 24 * 60 * 60 * 1000;

export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function addDays(isoDate: string, days: number): string {
  return toISODate(new Date(new Date(isoDate).getTime() + days * DAY_MS));
}

/** Consecutive ISO dates ending with `endDate` (inclusive), oldest first. */
export function lastNDates(endDate: string, n: number): string[] {
  return Array.from({ length: n }, (_, i) => addDays(endDate, i - (n - 1)));
}

export function formatShortDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}
