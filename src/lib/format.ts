const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-12-05" -> "5 Dec 2026". Pure string work, so it never shifts a day across time zones. */
export function formatDate(date: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return date;
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}`;
}

/** "2026-12" style month label for the heatmap axis. */
export const monthName = (date: string): string => MONTHS[Number(date.slice(5, 7)) - 1] ?? '';

export const plural = (n: number, word: string): string => `${n} ${word}${n === 1 ? '' : 's'}`;

/** "69.1" -> "69th percentile"; shown with a measured-on date so a stale figure is not mistaken for current. */
export function percentileText(p: number): string {
  const rounded = Math.round(p);
  const suffix = rounded % 100 >= 11 && rounded % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[rounded % 10] ?? 'th';
  return `${rounded}${suffix} percentile`;
}

/** How one accepted solve went, from whatever was recorded about it. */
export function solveSummary({ attempts, failedStatuses = [], elapsedSec }: { attempts?: number; failedStatuses?: string[]; elapsedSec?: number }): string {
  const parts = [
    attempts ? (attempts === 1 ? 'Accepted on the first try' : `Accepted on attempt ${attempts}`) : 'Accepted',
    failedStatuses.length ? `after ${failedStatuses.join(', ')}` : '',
    elapsedSec === undefined ? '' : elapsedSec < 60 ? `in ${plural(elapsedSec, 'second')}` : `in ${plural(Math.round(elapsedSec / 60), 'minute')}`,
  ];
  return parts.filter(Boolean).join(' ');
}
