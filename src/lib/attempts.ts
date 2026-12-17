import type { Difficulty, LeetcodeIndex, Notes } from '@/contract/types';

/** One submission of a problem, accepted or not. */
export interface NumberedAttempt {
  /** Counts from 1 and starts again after each accept. */
  number: number;
  submissionId: string;
  /** Unix seconds. */
  at: number;
  date: string;
  lang: string;
  accepted: boolean;
  /** "Accepted", or LeetCode's verdict for a miss. */
  status: string;
  testsPassed?: number;
  testsTotal?: number;
  path?: string;
  runtime?: string;
  memory?: string;
  notes?: Notes;
}

/** Every saved miss and accept of one problem, oldest first. */
export function numberedAttempts(index: LeetcodeIndex, slug: string): NumberedAttempt[] {
  const misses = (index.failedAttempts ?? [])
    .filter((a) => a.slug === slug)
    .map(({ at, submissionId, date, lang, status, testsPassed, testsTotal, path }) => ({
      at, submissionId, date, lang, status, testsPassed, testsTotal, path, accepted: false,
    }));
  const accepts = index.activity
    .filter((a) => a.slug === slug)
    .map(({ at, submissionId, date, lang, path, runtime, memory, notes }) => ({
      at, submissionId, date, lang, path, runtime, memory, notes, status: 'Accepted', accepted: true,
    }));

  let number = 0;
  return [...misses, ...accepts]
    .sort((a, b) => a.at - b.at)
    .map((attempt) => {
      number += 1;
      const entry: NumberedAttempt = { number, ...attempt };
      if (attempt.accepted) number = 0;
      return entry;
    });
}

/** A problem with saved misses and no accept yet. */
export interface UnsolvedProblem {
  slug: string;
  frontendId: string;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  attemptCount: number;
  lastDate: string;
  lastStatus: string;
  testsPassed?: number;
  testsTotal?: number;
}

/** Problems that appear only among the misses, most recently tried first. */
export function unsolvedProblems(index: LeetcodeIndex): UnsolvedProblem[] {
  const bySlug = new Map<string, NonNullable<LeetcodeIndex['failedAttempts']>>();
  for (const a of index.failedAttempts ?? []) {
    if (Object.hasOwn(index.problems, a.slug)) continue;
    bySlug.set(a.slug, [...(bySlug.get(a.slug) ?? []), a]);
  }
  return [...bySlug.values()]
    .map((misses) => [misses.length, misses.reduce((best, a) => (a.at >= best.at ? a : best))] as const)
    .sort(([, a], [, b]) => b.at - a.at)
    .map(([attemptCount, { slug, frontendId, title, difficulty, tags, date, status, testsPassed, testsTotal }]) => ({
      slug, frontendId, title, difficulty, tags, attemptCount, lastDate: date, lastStatus: status, testsPassed, testsTotal,
    }));
}

/** "50 of 66 tests passed", or empty when LeetCode did not report them. */
export function testsText({ testsPassed, testsTotal }: { testsPassed?: number; testsTotal?: number }): string {
  return testsPassed === undefined || testsTotal === undefined ? '' : `${testsPassed} of ${testsTotal} tests passed`;
}
