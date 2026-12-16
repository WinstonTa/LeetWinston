import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LeetcodeIndex } from '../src/contract/types';
import { addDays, buildHeatmap, computeStreaks, daysBetween, summarize } from '../src/lib/stats';

const load = (name: string) => JSON.parse(readFileSync(path.resolve(__dirname, '..', 'fixtures', name), 'utf8')) as LeetcodeIndex;
const large = load('large.index.json');

/** An index with activity on the given dates (all for one problem), for streak tests. */
function withDates(dates: string[]): LeetcodeIndex {
  return {
    ...large,
    activity: dates.map((date, i) => ({ slug: 'two-sum', date, at: 1_700_000_000 + i, lang: 'python3', submissionId: String(i) })),
  };
}

describe('date helpers', () => {
  it('adds days across month, year and leap-day boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
  it('counts days between dates, unaffected by DST', () => {
    expect(daysBetween('2026-03-07', '2026-03-09')).toBe(2);
    expect(daysBetween('2026-11-01', '2026-11-02')).toBe(1);
  });
});

describe('computeStreaks', () => {
  it('finds the longest run and the current one', () => {
    const idx = withDates(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-07', '2026-12-08']);
    expect(computeStreaks(idx, '2026-12-08')).toEqual({ current: 2, longest: 3, activeDays: 5 });
  });

  it('keeps a streak alive through today until a whole day is missed', () => {
    const idx = withDates(['2026-12-06', '2026-12-07']);
    expect(computeStreaks(idx, '2026-12-07').current).toBe(2);
    expect(computeStreaks(idx, '2026-12-08').current).toBe(2); // yesterday was the last solve
    expect(computeStreaks(idx, '2026-12-09').current).toBe(0);
  });

  it('counts several solves in one day once', () => {
    const idx = withDates(['2026-12-01', '2026-12-01', '2026-12-01']);
    expect(computeStreaks(idx, '2026-12-01')).toEqual({ current: 1, longest: 1, activeDays: 1 });
  });

  it('handles no activity', () => {
    expect(computeStreaks({ ...large, activity: [] }, '2026-12-01')).toEqual({ current: 0, longest: 0, activeDays: 0 });
  });

  it('works on the large fixture without throwing', () => {
    const s = computeStreaks(large, '2026-12-31');
    expect(s.longest).toBeGreaterThanOrEqual(s.current);
    expect(s.activeDays).toBeGreaterThan(0);
  });
});

describe('buildHeatmap', () => {
  const idx = withDates(['2026-12-02', '2026-12-02', '2026-12-05']);

  it('is a grid of Sunday-first weeks that ends on today', () => {
    const grid = buildHeatmap(idx, '2026-12-09', 4); // a Wednesday
    expect(grid).toHaveLength(4);
    expect(new Date(`${grid[0]![0]!.date}T00:00:00Z`).getUTCDay()).toBe(0);
    expect(grid.slice(0, -1).every((w) => w.length === 7)).toBe(true);
    const last = grid[3]!;
    expect(last[last.length - 1]!.date).toBe('2026-12-09');
    expect(last).toHaveLength(4); // Sun..Wed
  });

  it('counts solves per day', () => {
    const days = buildHeatmap(idx, '2026-12-09', 4).flat();
    expect(days.find((d) => d.date === '2026-12-02')!.count).toBe(2);
    expect(days.find((d) => d.date === '2026-12-05')!.count).toBe(1);
    expect(days.find((d) => d.date === '2026-12-03')!.count).toBe(0);
  });

  it('has no gaps or repeats', () => {
    const dates = buildHeatmap(large, '2026-12-31').flat().map((d) => d.date);
    expect(new Set(dates).size).toBe(dates.length);
    for (let i = 1; i < dates.length; i++) expect(daysBetween(dates[i - 1]!, dates[i]!)).toBe(1);
  });
});

describe('summarize', () => {
  const s = summarize(large);

  it('derives totals from the problems, not from stored counters', () => {
    expect(s.solved).toBe(Object.keys(large.problems).length);
    expect(s.byDifficulty.Easy + s.byDifficulty.Medium + s.byDifficulty.Hard).toBe(s.solved);
    expect(s.submissions).toBe(large.activity.length);
  });

  it('ranks topics and languages by count, then name', () => {
    for (const list of [s.topics, s.languages]) {
      for (let i = 1; i < list.length; i++) {
        const [a, b] = [list[i - 1]!, list[i]!];
        expect(a.count > b.count || (a.count === b.count && a.name.localeCompare(b.name) <= 0)).toBe(true);
      }
    }
  });

  it('counts problems with a written thought process', () => {
    const expected = Object.values(large.problems).filter((p) => p.notes?.thoughtProcess).length;
    expect(s.withNotes).toBe(expected);
  });

  it('reports the first and last solve dates', () => {
    const dates = large.activity.map((a) => a.date).sort();
    expect([s.firstSolved, s.lastSolved]).toEqual([dates[0], dates[dates.length - 1]]);
  });

  it('copes with an empty index', () => {
    const empty = summarize({ ...large, problems: {}, activity: [] });
    expect(empty).toMatchObject({ solved: 0, submissions: 0, withNotes: 0, topics: [], languages: [] });
    expect(empty.firstSolved).toBeUndefined();
  });
});
