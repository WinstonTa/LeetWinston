import { cacheLife } from 'next/cache';
import type { Problem } from '@/contract/types';
import { localDate } from '@/contract/dates';
import { highlight } from './highlight';
import { configFromEnv, loadIndex, loadSolutionSource } from './load-index';
import { buildFacets, buildRows, pickOpening } from './rows';
import { buildHeatmap, computeStreaks, summarize } from './stats';

/**
 * Everything the home page shows, derived once and cached for an hour. A bad or unreachable
 * index throws, so a broken deploy never replaces a working one.
 */
export async function getSite() {
  'use cache';
  cacheLife('hours');
  const index = await loadIndex(configFromEnv(process.env));
  const today = localDate(Math.floor(Date.now() / 1000), index.timezone);
  const rows = buildRows(index);
  return {
    today,
    summary: summarize(index),
    streaks: computeStreaks(index, today),
    heatmap: buildHeatmap(index, today),
    rows,
    facets: buildFacets(rows),
    opening: pickOpening(rows, index),
  };
}

export async function getSlugs(): Promise<string[]> {
  'use cache';
  cacheLife('hours');
  return Object.keys((await loadIndex(configFromEnv(process.env))).problems);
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
  date: string;
  lang: string;
  attempts?: number;
  failedStatuses: string[];
  elapsedSec?: number;
}

/** One problem with its notes, how each solve went, and highlighted source. Null if the slug is unknown. */
export async function getProblem(slug: string) {
  'use cache';
  cacheLife('hours');
  const config = configFromEnv(process.env);
  const index = await loadIndex(config);
  const problem: Problem | undefined = index.problems[slug];
  if (!problem) return null;

  const solutions: SolutionView[] = await Promise.all(
    Object.entries(problem.solutions)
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

  const history: Attempt[] = index.activity
    .filter((a) => a.slug === slug)
    .map((a) => ({ date: a.date, lang: a.lang, attempts: a.attempts, failedStatuses: a.failedStatuses ?? [], elapsedSec: a.elapsedSec }))
    .reverse();

  return { slug, problem, solutions, history };
}
