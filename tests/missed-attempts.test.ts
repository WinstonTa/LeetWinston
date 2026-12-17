import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LeetcodeIndex } from '../src/contract/types';
import { validateIndex } from '../src/contract/validate';
import { attemptsFor, buildFacets, buildRows, latestSolve, recentSolves } from '../src/lib/rows';
import { buildHeatmap, computeStreaks, summarize } from '../src/lib/stats';

const index = JSON.parse(readFileSync(path.resolve(__dirname, '..', 'fixtures', 'missed-attempts.index.json'), 'utf8')) as LeetcodeIndex;
const { failedAttempts = [], ...solvedOnly } = index;
const today = '2026-06-10';

describe('an index with missed attempts', () => {
  it('is accepted', () => {
    const result = validateIndex(index);
    expect(result.ok, result.ok ? '' : result.errors.join('\n')).toBe(true);
  });

  it('derives the same numbers as the index without them', () => {
    expect(failedAttempts.length).toBeGreaterThan(0);
    expect(summarize(index)).toEqual(summarize(solvedOnly));
    expect(computeStreaks(index, today)).toEqual(computeStreaks(solvedOnly, today));
    expect(buildHeatmap(index, today)).toEqual(buildHeatmap(solvedOnly, today));
    expect(buildRows(index)).toEqual(buildRows(solvedOnly));
    expect(buildFacets(buildRows(index))).toEqual(buildFacets(buildRows(solvedOnly)));
    expect(latestSolve(index)).toEqual(latestSolve(solvedOnly));
    expect(recentSolves(buildRows(index), index)).toEqual(recentSolves(buildRows(solvedOnly), solvedOnly));
    expect(attemptsFor(index, 'two-sum')).toEqual(attemptsFor(solvedOnly, 'two-sum'));
  });

  it('does not list a problem that was only missed', () => {
    const unsolved = failedAttempts.map((a) => a.slug).filter((slug) => !Object.hasOwn(index.problems, slug));
    expect(unsolved.length).toBeGreaterThan(0);
    for (const slug of unsolved) expect(buildRows(index).map((r) => r.slug)).not.toContain(slug);
  });
});
