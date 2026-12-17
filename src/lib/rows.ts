import type { ActivityEntry, Difficulty, LeetcodeIndex } from '@/contract/types';
import { attemptsToSolve, unsolvedProblems } from './attempts';

/** One line of the problem ledger: everything the list shows, nothing it does not. */
export interface ProblemRow {
  slug: string;
  frontendId: string;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  featured: boolean;
  pattern?: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  /** True when a thought process has been written, so the row can promise something to read. */
  hasReasoning: boolean;
  langs: string[];
  /** Every calendar date with an accepted solve, in the index timezone. */
  dates: string[];
  /** False for a problem with saved misses and no accept yet. */
  solved: boolean;
  /** Submissions up to the first accept, or misses so far when unsolved. Absent if unknown. */
  tries?: number;
  /** Accepted submissions of this problem, in any language. */
  solveCount: number;
  /** Unix seconds of the latest solve, or of the latest miss when unsolved. */
  lastAt: number;
  /** Calendar date of the same, in the index timezone. */
  lastDate: string;
}

const numericFirst = (a: string, b: string) => {
  const [na, nb] = [/^\d+$/.test(a), /^\d+$/.test(b)];
  if (na && nb) return Number(a) - Number(b);
  return na ? -1 : nb ? 1 : a.localeCompare(b);
};

/** Rows for every problem, solved or still being worked on, most recent first. */
export function buildRows(index: LeetcodeIndex): ProblemRow[] {
  const last = new Map<string, { at: number; date: string }>();
  const dates = new Map<string, Set<string>>();
  const counts = new Map<string, number>();
  for (const a of index.activity) {
    const seen = last.get(a.slug);
    if (!seen || a.at > seen.at) last.set(a.slug, { at: a.at, date: a.date });
    dates.set(a.slug, (dates.get(a.slug) ?? new Set()).add(a.date));
    counts.set(a.slug, (counts.get(a.slug) ?? 0) + 1);
  }
  const solved = Object.entries(index.problems)
    .map(([slug, p]): ProblemRow => {
      const seen = last.get(slug);
      const tries = attemptsToSolve(index, slug);
      return {
        slug,
        frontendId: p.frontendId,
        title: p.title,
        difficulty: p.difficulty,
        tags: p.tags,
        featured: p.featured,
        ...(p.notes?.pattern ? { pattern: p.notes.pattern } : {}),
        ...(p.notes?.timeComplexity ? { timeComplexity: p.notes.timeComplexity } : {}),
        ...(p.notes?.spaceComplexity ? { spaceComplexity: p.notes.spaceComplexity } : {}),
        hasReasoning: Boolean(p.notes?.thoughtProcess),
        langs: Object.keys(p.solutions).sort(),
        dates: [...(dates.get(slug) ?? [])],
        solved: true,
        ...(tries === undefined ? {} : { tries }),
        solveCount: counts.get(slug) ?? 0,
        lastAt: seen?.at ?? 0,
        lastDate: seen?.date ?? '',
      };
    });
  const unsolved = unsolvedProblems(index).map((p): ProblemRow => {
    const misses = (index.failedAttempts ?? []).filter((a) => a.slug === p.slug);
    return {
      slug: p.slug,
      frontendId: p.frontendId,
      title: p.title,
      difficulty: p.difficulty,
      tags: p.tags,
      featured: false,
      hasReasoning: misses.some((a) => a.notes?.thoughtProcess),
      langs: [...new Set(misses.map((a) => a.lang))].sort(),
      // "Solved on" filters by these, and there is no solve.
      dates: [],
      solved: false,
      tries: p.attemptCount,
      solveCount: 0,
      lastAt: Math.max(...misses.map((a) => a.at)),
      lastDate: p.lastDate,
    };
  });
  return [...solved, ...unsolved].sort((a, b) => b.lastAt - a.lastAt || numericFirst(a.frontendId, b.frontendId));
}

export interface RecentSolve extends Pick<ProblemRow, 'slug' | 'title' | 'difficulty' | 'lastDate' | 'solveCount'> {
  takeaway?: string;
}

/** The last problems worked on. A problem solved again moves to the front; it is listed once. */
export function recentSolves(rows: ProblemRow[], index: LeetcodeIndex, limit = 3): RecentSolve[] {
  return rows.filter((r) => r.solved).slice(0, limit).map(({ slug, title, difficulty, lastDate, solveCount }) => {
    const takeaway = index.problems[slug]?.notes?.takeaway?.trim();
    return { slug, title, difficulty, lastDate, solveCount, ...(takeaway ? { takeaway } : {}) };
  });
}

export interface LatestSolve {
  frontendId: string;
  title: string;
  difficulty: Difficulty;
  lang: string;
  runtime?: string;
  attempts?: number;
  failedStatuses?: string[];
  elapsedSec?: number;
}

/** The most recent accepted submission, as the landing page shows it. Null before the first solve. */
export function latestSolve(index: LeetcodeIndex): LatestSolve | null {
  const last = index.activity.reduce<(typeof index.activity)[number] | undefined>((best, a) => (!best || a.at > best.at ? a : best), undefined);
  const problem = last && Object.hasOwn(index.problems, last.slug) ? index.problems[last.slug] : undefined;
  if (!last || !problem) return null;
  const { frontendId, title, difficulty } = problem;
  const runtime = problem.solutions[last.lang]?.runtime;
  const { lang, attempts, failedStatuses, elapsedSec } = last;
  return { frontendId, title, difficulty, lang, runtime, attempts, failedStatuses, elapsedSec };
}

/** Every accepted solve of one problem, newest first, with whatever was kept from it. */
export function attemptsFor(index: LeetcodeIndex, slug: string): ActivityEntry[] {
  return index.activity.filter((a) => a.slug === slug).sort((a, b) => b.at - a.at);
}

export interface Filters {
  query: string;
  /** Empty means all. */
  difficulties: Difficulty[];
  tag: string;
  pattern: string;
  lang: string;
  featuredOnly: boolean;
  /** YYYY-MM-DD, or empty. */
  day: string;
  reasoningOnly: boolean;
}

export const NO_FILTERS: Filters = { query: '', difficulties: [], tag: '', pattern: '', lang: '', featuredOnly: false, day: '', reasoningOnly: false };

/** Rows matching every active filter. Search matches the number, title, tags and pattern. */
export function filterRows(rows: ProblemRow[], f: Filters): ProblemRow[] {
  const words = f.query.toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter((r) => {
    if (f.featuredOnly && !r.featured) return false;
    if (f.difficulties.length && !f.difficulties.includes(r.difficulty)) return false;
    if (f.tag && !r.tags.includes(f.tag)) return false;
    if (f.pattern && r.pattern !== f.pattern) return false;
    if (f.lang && !r.langs.includes(f.lang)) return false;
    if (f.day && !r.dates.includes(f.day)) return false;
    if (f.reasoningOnly && !r.hasReasoning) return false;
    if (words.length) {
      const hay = `${r.frontendId} ${r.title} ${r.tags.join(' ')} ${r.pattern ?? ''}`.toLowerCase();
      if (!words.every((w) => hay.includes(w))) return false;
    }
    return true;
  });
}

export interface Facets {
  tags: string[];
  patterns: string[];
  langs: string[];
}

/** The values each dropdown offers, most common first, so the useful options come first. */
export function buildFacets(rows: ProblemRow[]): Facets {
  const rank = (values: string[]) => {
    const counts = new Map<string, number>();
    for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([v]) => v);
  };
  return {
    tags: rank(rows.flatMap((r) => r.tags)),
    patterns: rank(rows.flatMap((r) => (r.pattern ? [r.pattern] : []))),
    langs: rank(rows.flatMap((r) => r.langs)),
  };
}
