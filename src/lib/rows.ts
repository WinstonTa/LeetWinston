import type { Difficulty, LeetcodeIndex } from '@/contract/types';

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
  /** Unix seconds of the latest solve. */
  lastAt: number;
  /** Calendar date of the latest solve, in the index timezone. */
  lastDate: string;
}

const numericFirst = (a: string, b: string) => {
  const [na, nb] = [/^\d+$/.test(a), /^\d+$/.test(b)];
  if (na && nb) return Number(a) - Number(b);
  return na ? -1 : nb ? 1 : a.localeCompare(b);
};

/** Rows for every problem, most recently solved first. */
export function buildRows(index: LeetcodeIndex): ProblemRow[] {
  const last = new Map<string, { at: number; date: string }>();
  const dates = new Map<string, Set<string>>();
  for (const a of index.activity) {
    const seen = last.get(a.slug);
    if (!seen || a.at > seen.at) last.set(a.slug, { at: a.at, date: a.date });
    dates.set(a.slug, (dates.get(a.slug) ?? new Set()).add(a.date));
  }
  return Object.entries(index.problems)
    .map(([slug, p]): ProblemRow => {
      const seen = last.get(slug);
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
        lastAt: seen?.at ?? 0,
        lastDate: seen?.date ?? '',
      };
    })
    .sort((a, b) => b.lastAt - a.lastAt || numericFirst(a.frontendId, b.frontendId));
}

export interface Opening {
  slug: string;
  title: string;
  takeaway: string;
  date: string;
}

/** The takeaway of the most recently solved problem that has one; the page opens with the author's own words. */
export function pickOpening(rows: ProblemRow[], index: LeetcodeIndex): Opening | null {
  for (const row of rows) {
    const takeaway = index.problems[row.slug]?.notes?.takeaway?.trim();
    if (takeaway) return { slug: row.slug, title: row.title, takeaway, date: row.lastDate };
  }
  return null;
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
