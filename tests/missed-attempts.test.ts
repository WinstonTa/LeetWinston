import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LeetcodeIndex } from '../src/contract/types';
import { validateIndex } from '../src/contract/validate';
import { attemptsToSolve, numberedAttempts, testsText, unsolvedProblems } from '../src/lib/attempts';
import { attemptsFor, buildRows, latestSolve, recentSolves } from '../src/lib/rows';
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
    // The table also shows how many tries a solve took, and unsolved problems; nothing about the solves changes.
    const solves = (rows: ReturnType<typeof buildRows>) => rows.filter((r) => r.solved).map((r) => ({ ...r, tries: undefined }));
    expect(solves(buildRows(index))).toEqual(solves(buildRows(solvedOnly)));
    expect(latestSolve(index)).toEqual(latestSolve(solvedOnly));
    expect(recentSolves(buildRows(index), index)).toEqual(recentSolves(buildRows(solvedOnly), solvedOnly));
    expect(attemptsFor(index, 'two-sum')).toEqual(attemptsFor(solvedOnly, 'two-sum'));
  });

  it('lists a problem that was only missed as unsolved, outside recent solves', () => {
    const unsolved = failedAttempts.map((a) => a.slug).filter((slug) => !Object.hasOwn(index.problems, slug));
    expect(unsolved.length).toBeGreaterThan(0);
    const rows = buildRows(index);
    for (const slug of unsolved) {
      expect(rows.find((r) => r.slug === slug)).toMatchObject({ solved: false, tries: 1, solveCount: 0, dates: [] });
      expect(recentSolves(rows, index, 10).map((r) => r.slug)).not.toContain(slug);
    }
  });
});

describe('attempts to solve', () => {
  it('counts up to the first accept, trusting the larger of the two records', () => {
    expect(attemptsToSolve(index, 'two-sum')).toBe(2);
    const later: LeetcodeIndex = { ...index, failedAttempts: [...failedAttempts, { ...failedAttempts[0]!, submissionId: '1300000004', at: 1781000700 }] };
    expect(attemptsToSolve(later, 'two-sum')).toBe(2);
  });

  it('is unknown when nothing was recorded, and for an unsolved problem', () => {
    const bare: LeetcodeIndex = { ...solvedOnly, activity: solvedOnly.activity.map((a) => ({ ...a, attempts: undefined })) };
    expect(attemptsToSolve(bare, 'two-sum')).toBeUndefined();
    expect(attemptsToSolve(index, 'trapping-rain-water')).toBeUndefined();
  });
});

describe('the attempt timeline', () => {
  it('orders misses and accepts by time and numbers them from 1', () => {
    expect(numberedAttempts(index, 'two-sum').map((a) => [a.number, a.status])).toEqual([[1, 'Wrong Answer'], [2, 'Accepted']]);
  });

  it('starts numbering again after an accept', () => {
    const retried: LeetcodeIndex = {
      ...index,
      failedAttempts: [...failedAttempts, { ...failedAttempts[0]!, submissionId: '1300000003', at: 1781000700 }],
    };
    expect(numberedAttempts(retried, 'two-sum').map((a) => a.number)).toEqual([1, 2, 1]);
  });

  it('lists only never-accepted problems as unsolved', () => {
    expect(unsolvedProblems(index)).toMatchObject([{ slug: 'trapping-rain-water', attemptCount: 1, lastStatus: 'Time Limit Exceeded' }]);
    expect(unsolvedProblems(solvedOnly)).toEqual([]);
  });

  it('says nothing about tests LeetCode did not report', () => {
    expect(testsText({})).toBe('');
    expect(testsText({ testsPassed: 0, testsTotal: 3 })).toBe('0 of 3 tests passed');
  });
});
