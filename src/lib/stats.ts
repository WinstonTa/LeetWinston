import type { Difficulty, LeetcodeIndex } from '@/contract/types';

/** All dates are YYYY-MM-DD strings in the index's timezone; arithmetic is done in UTC so DST never shifts a day. */
const toUtc = (date: string) => {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  return Date.UTC(y, m - 1, d);
};
const fromUtc = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const DAY = 86_400_000;

export const addDays = (date: string, days: number): string => fromUtc(toUtc(date) + days * DAY);
export const daysBetween = (from: string, to: string): number => Math.round((toUtc(to) - toUtc(from)) / DAY);

export interface Streaks {
  /** Consecutive days with a solve, ending today or yesterday (a streak is not broken until a whole day is missed). */
  current: number;
  longest: number;
  activeDays: number;
}

export function computeStreaks(index: LeetcodeIndex, today: string): Streaks {
  const days = [...new Set(index.activity.map((a) => a.date))].sort();
  let longest = 0;
  let run = 0;
  let previous: string | undefined;
  for (const day of days) {
    run = previous !== undefined && daysBetween(previous, day) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = day;
  }
  // `run` is now the streak ending on the last active day.
  const last = days[days.length - 1];
  const current = last !== undefined && daysBetween(last, today) <= 1 ? run : 0;
  return { current, longest, activeDays: days.length };
}

export interface HeatmapDay {
  date: string;
  count: number;
}

/**
 * Weeks (Sunday first) covering the 52 weeks up to and including `today`, like GitHub's
 * graph. Days after `today` in the last week are omitted.
 */
export function buildHeatmap(index: LeetcodeIndex, today: string, weeks = 53): HeatmapDay[][] {
  const counts = new Map<string, number>();
  for (const a of index.activity) counts.set(a.date, (counts.get(a.date) ?? 0) + 1);

  const weekday = new Date(toUtc(today)).getUTCDay(); // 0 = Sunday
  const start = addDays(today, -(weekday + (weeks - 1) * 7));
  const grid: HeatmapDay[][] = [];
  for (let w = 0; w < weeks; w++) {
    const column: HeatmapDay[] = [];
    for (let d = 0; d < 7; d++) {
      const date = addDays(start, w * 7 + d);
      if (date > today) break;
      column.push({ date, count: counts.get(date) ?? 0 });
    }
    grid.push(column);
  }
  return grid;
}

export interface Count {
  name: string;
  count: number;
}

const byCountThenName = (a: Count, b: Count) => b.count - a.count || a.name.localeCompare(b.name);

export interface Summary {
  solved: number;
  byDifficulty: Record<Difficulty, number>;
  /** Accepted submissions logged, including re-solves. */
  submissions: number;
  /** Problems with at least one solution in each language, most used first. */
  languages: Count[];
  topics: Count[];
  patterns: Count[];
  /** Problems with a written thought process. */
  withNotes: number;
  firstSolved?: string;
  lastSolved?: string;
}

/** Totals and splits are derived here, never stored in the index. */
export function summarize(index: LeetcodeIndex): Summary {
  const problems = Object.values(index.problems);
  const byDifficulty: Record<Difficulty, number> = { Easy: 0, Medium: 0, Hard: 0 };
  const languages = new Map<string, number>();
  const topics = new Map<string, number>();
  const patterns = new Map<string, number>();
  let withNotes = 0;

  for (const p of problems) {
    byDifficulty[p.difficulty]++;
    for (const lang of Object.keys(p.solutions)) languages.set(lang, (languages.get(lang) ?? 0) + 1);
    for (const tag of p.tags) topics.set(tag, (topics.get(tag) ?? 0) + 1);
    const pattern = p.notes?.pattern?.trim();
    if (pattern) patterns.set(pattern, (patterns.get(pattern) ?? 0) + 1);
    if (p.notes?.thoughtProcess) withNotes++;
  }
  const rank = (m: Map<string, number>): Count[] => [...m].map(([name, count]) => ({ name, count })).sort(byCountThenName);
  const dates = index.activity.map((a) => a.date).sort();

  return {
    solved: problems.length,
    byDifficulty,
    submissions: index.activity.length,
    languages: rank(languages),
    topics: rank(topics),
    patterns: rank(patterns),
    withNotes,
    firstSolved: dates[0],
    lastSolved: dates[dates.length - 1],
  };
}
