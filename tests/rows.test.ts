import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LeetcodeIndex } from '../src/contract/types';
import { NO_FILTERS, buildFacets, buildRows, filterRows, attemptsFor, latestSolve, recentSolves } from '../src/lib/rows';

const large = JSON.parse(readFileSync(path.resolve(__dirname, '..', 'fixtures', 'large.index.json'), 'utf8')) as LeetcodeIndex;
const rows = buildRows(large);

describe('buildRows', () => {
  it('has one row per problem, newest solve first', () => {
    expect(rows).toHaveLength(Object.keys(large.problems).length);
    for (let i = 1; i < rows.length; i++) expect(rows[i - 1]!.lastAt).toBeGreaterThanOrEqual(rows[i]!.lastAt);
  });

  it('takes the latest solve time from the activity log, across re-solves', () => {
    const slug = rows[0]!.slug;
    const latest = Math.max(...large.activity.filter((a) => a.slug === slug).map((a) => a.at));
    expect(rows[0]!.lastAt).toBe(latest);
  });

  it('marks reasoning only where a thought process exists', () => {
    for (const r of rows) expect(r.hasReasoning).toBe(Boolean(large.problems[r.slug]!.notes?.thoughtProcess));
  });

  it('lists languages alphabetically', () => {
    for (const r of rows) expect(r.langs).toEqual([...r.langs].sort());
  });
});


describe('filterRows', () => {
  it('returns everything with no filters', () => {
    expect(filterRows(rows, NO_FILTERS)).toHaveLength(rows.length);
  });

  it('filters by difficulty, any of several', () => {
    const out = filterRows(rows, { ...NO_FILTERS, difficulties: ['Hard', 'Easy'] });
    expect(out.length).toBeGreaterThan(0);
    expect(out.every((r) => r.difficulty === 'Hard' || r.difficulty === 'Easy')).toBe(true);
  });

  it('filters by tag, pattern and language together', () => {
    const f = buildFacets(rows);
    const out = filterRows(rows, { ...NO_FILTERS, tag: f.tags[0]!, lang: f.langs[0]! });
    expect(out.every((r) => r.tags.includes(f.tags[0]!) && r.langs.includes(f.langs[0]!))).toBe(true);
    const withPattern = filterRows(rows, { ...NO_FILTERS, pattern: f.patterns[0]! });
    expect(withPattern.length).toBeGreaterThan(0);
    expect(withPattern.every((r) => r.pattern === f.patterns[0])).toBe(true);
  });

  it('featuredOnly keeps featured problems', () => {
    const out = filterRows(rows, { ...NO_FILTERS, featuredOnly: true });
    expect(out.length).toBe(rows.filter((r) => r.featured).length);
    expect(out.every((r) => r.featured)).toBe(true);
  });

  it('searches number, title, tags and pattern; every word must match', () => {
    const r = rows[0]!;
    expect(filterRows(rows, { ...NO_FILTERS, query: r.title.toUpperCase() }).map((x) => x.slug)).toContain(r.slug);
    expect(filterRows(rows, { ...NO_FILTERS, query: `${r.frontendId}` }).map((x) => x.slug)).toContain(r.slug);
    expect(filterRows(rows, { ...NO_FILTERS, query: `${r.title} zzzzzz` })).toEqual([]);
  });
});

describe('buildFacets', () => {
  it('lists each value once, most common first', () => {
    const f = buildFacets(rows);
    expect(new Set(f.tags).size).toBe(f.tags.length);
    const count = (t: string) => rows.filter((r) => r.tags.includes(t)).length;
    for (let i = 1; i < f.tags.length; i++) expect(count(f.tags[i - 1]!)).toBeGreaterThanOrEqual(count(f.tags[i]!));
  });
});

describe('recentSolves', () => {
  const index = {
    version: 1 as const,
    timezone: 'UTC',
    updatedAt: '2026-12-02T00:00:00.000Z',
    problems: {
      a: { frontendId: '1', title: 'A', difficulty: 'Easy' as const, tags: [], featured: false, solutions: {}, notes: { takeaway: ' learned ' } },
      b: { frontendId: '2', title: 'B', difficulty: 'Hard' as const, tags: [], featured: false, solutions: {} },
    },
    activity: [
      { slug: 'a', date: '2026-12-01', at: 1, lang: 'python3', submissionId: '1' },
      { slug: 'b', date: '2026-12-01', at: 2, lang: 'python3', submissionId: '2' },
      { slug: 'a', date: '2026-12-02', at: 3, lang: 'java', submissionId: '3' },
    ],
  };

  it('moves a problem solved again to the front, listed once with its count', () => {
    expect(recentSolves(buildRows(index), index).map((r) => [r.slug, r.solveCount, r.takeaway])).toEqual([
      ['a', 2, 'learned'],
      ['b', 1, undefined],
    ]);
  });
  it('keeps only as many as asked', () => {
    expect(recentSolves(buildRows(index), index, 1)).toHaveLength(1);
  });
});

describe('latestSolve', () => {
  it('takes the newest accepted submission with its problem and runtime', () => {
    const newest = large.activity.reduce((a, b) => (b.at > a.at ? b : a));
    const latest = latestSolve(large)!;
    expect(latest.title).toBe(large.problems[newest.slug]!.title);
    expect(latest.lang).toBe(newest.lang);
    expect(latest.runtime).toBe(large.problems[newest.slug]!.solutions[newest.lang]?.runtime);
  });

  it('is null before the first solve', () => {
    expect(latestSolve({ ...large, activity: [] })).toBeNull();
  });
});

describe('attemptsFor', () => {
  it('lists each solve of one problem newest first, with its own code path', () => {
    const slug = rows.find((r) => r.solveCount > 2)!.slug;
    const out = attemptsFor(large, slug);
    expect(out).toHaveLength(rows.find((r) => r.slug === slug)!.solveCount);
    for (let i = 1; i < out.length; i++) expect(out[i - 1]!.at).toBeGreaterThan(out[i]!.at);
    expect(new Set(out.map((a) => a.path)).size).toBe(out.length);
  });
});

