import { cacheLife, cacheTag } from 'next/cache';
import type { Notes, Problem } from '@/contract/types';
import { localDate } from '@/contract/dates';
import { numberedAttempts, unsolvedProblems, type NumberedAttempt } from './attempts';
import { highlight } from './highlight';
import { configFromEnv, loadIndex, loadSolutionSource, resolveRef } from './load-index';
import { attemptsFor, buildFacets, buildRows, latestSolve, recentSolves } from './rows';
import { buildHeatmap, computeStreaks, summarize } from './stats';

/** Tag on everything read from the repository; POST /api/revalidate expires it. */
export const INDEX_TAG = 'leetcode-index';

/**
 * The index and the commit it was read at, fetched once and shared by every page. The token stays
 * out of the return value, which is what gets cached.
 */
async function getSnapshot() {
  'use cache';
  cacheLife('hours');
  cacheTag(INDEX_TAG);
  const config = configFromEnv(process.env);
  const ref = await resolveRef(config);
  const index = await loadIndex({ ...config, branch: ref ?? config.branch });
  return { index, ref };
}

/**
 * Everything the home page shows, derived once and cached for an hour. A bad or unreachable
 * index throws, so a broken deploy never replaces a working one.
 */
export async function getSite() {
  'use cache';
  cacheLife('hours');
  const { index } = await getSnapshot();
  const today = localDate(Math.floor(Date.now() / 1000), index.timezone);
  const rows = buildRows(index);
  return {
    today,
    summary: summarize(index),
    streaks: computeStreaks(index, today),
    heatmap: buildHeatmap(index, today),
    rows,
    facets: buildFacets(rows),
    recent: recentSolves(rows, index),
    latest: latestSolve(index),
    unsolved: unsolvedProblems(index),
  };
}

export async function getSlugs(): Promise<string[]> {
  'use cache';
  cacheLife('hours');
  const { index } = await getSnapshot();
  return [...Object.keys(index.problems), ...unsolvedProblems(index).map((p) => p.slug)];
}

export interface SolutionView {
  lang: string;
  runtime?: string;
  memory?: string;
  runtimePercentile?: number;
  memoryPercentile?: number;
  /** YYYY-MM-DD the percentiles were measured. */
  measuredOn?: string;
  submittedOn: string;
  /** Highlighted HTML, or null when the source file could not be read. */
  html: string | null;
}

export interface Attempt {
  submissionId: string;
  date: string;
  lang: string;
  attempts?: number;
  failedStatuses: string[];
  elapsedSec?: number;
  runtime?: string;
  memory?: string;
  notes?: Notes;
  /** Highlighted code from this solve: null if it could not be read, absent if none was kept. */
  html?: string | null;
}

export interface TimelineEntry extends NumberedAttempt {
  /** As on Attempt: null if the code could not be read, absent if none was kept. */
  html?: string | null;
}

/** One problem with its notes, how each solve went, and highlighted source. Null if the slug is unknown. */
export async function getProblem(slug: string) {
  'use cache';
  cacheLife('hours');
  const { index, ref } = await getSnapshot();
  const env = configFromEnv(process.env);
  const config = { ...env, branch: ref ?? env.branch };
  // The slug comes from the URL, so "constructor" and friends must not reach the prototype.
  const problem: Problem | undefined = Object.hasOwn(index.problems, slug) ? index.problems[slug] : undefined;
  const unsolved = problem ? undefined : unsolvedProblems(index).find((p) => p.slug === slug);
  const heading = problem ?? unsolved;
  if (!heading) return null;

  const codeOf = async (path: string, lang: string) => {
    const source = await loadSolutionSource(config, path);
    return source === null ? null : highlight(source, lang);
  };

  const solutions: SolutionView[] = await Promise.all(
    Object.entries(problem?.solutions ?? {})
      .sort(([a], [b]) => a.localeCompare(b))
      .map(async ([lang, s]) => {
        const source = await loadSolutionSource(config, s.path);
        return {
          lang,
          ...(s.runtime ? { runtime: s.runtime } : {}),
          ...(s.memory ? { memory: s.memory } : {}),
          ...(s.runtimePercentile !== undefined ? { runtimePercentile: s.runtimePercentile } : {}),
          ...(s.memoryPercentile !== undefined ? { memoryPercentile: s.memoryPercentile } : {}),
          ...(s.percentilesAt !== undefined ? { measuredOn: localDate(s.percentilesAt, index.timezone) } : {}),
          submittedOn: localDate(s.submittedAt, index.timezone),
          html: source === null ? null : await highlight(source, lang),
        };
      }),
  );

  // With saved misses, one numbered timeline tells the whole story in place of the list of solves.
  const attempts = numberedAttempts(index, slug);
  const hasMisses = attempts.some((a) => !a.accepted);
  const timeline: TimelineEntry[] = hasMisses
    ? await Promise.all(attempts.map(async (a) => (a.path ? { ...a, html: await codeOf(a.path, a.lang) } : a)))
    : [];

  const solves = hasMisses ? attemptsFor(index, slug).slice(0, 1) : attemptsFor(index, slug);
  const history: Attempt[] = await Promise.all(
    solves.map(async ({ submissionId, date, lang, attempts, failedStatuses = [], elapsedSec, runtime, memory, notes, path }) => {
      // A problem solved once shows its code and notes above; there is nothing to fetch twice.
      const source = path && solves.length > 1 ? await loadSolutionSource(config, path) : undefined;
      const html = source === undefined ? undefined : source === null ? null : await highlight(source, lang);
      return { submissionId, date, lang, attempts, failedStatuses, elapsedSec, runtime, memory, notes, html };
    }),
  );

  const { frontendId, title, difficulty, tags } = heading;
  return {
    slug,
    solved: Boolean(problem),
    problem: { frontendId, title, difficulty, tags, notes: problem?.notes },
    solutions,
    history,
    timeline,
  };
}
