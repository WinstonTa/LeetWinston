import { readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { defineConfig } from '@playwright/test';

const PORT = 3100;

/** The large fixture plus missed attempts: on one solved problem and on one never solved. */
function fixtureWithMisses(): string {
  const index = JSON.parse(readFileSync(path.join(__dirname, 'fixtures', 'large.index.json'), 'utf8'));
  const solves: { slug: string; date: string; at: number }[] = index.activity;
  const once = solves.find((a) => solves.filter((b) => b.slug === a.slug).length === 1)!;
  const { frontendId, title, difficulty, tags } = index.problems[once.slug];
  const miss = (submissionId: string, at: number, date: string) => ({
    frontendId, title, difficulty, tags, date, at, lang: 'python3', submissionId,
    status: 'Wrong Answer', testsPassed: 50, testsTotal: 66, path: `problems/e2e/attempts/${submissionId}.py`,
  });
  const last = solves[solves.length - 1]!;
  index.failedAttempts = [
    { slug: once.slug, ...miss('9000000001', once.at - 1, once.date) },
    { ...miss('9000000002', last.at, last.date), slug: 'e2e-unsolved', frontendId: '9999', title: 'Unsolved Sample' },
  ];
  const file = path.join(os.tmpdir(), 'leetwinston-e2e-index.json');
  writeFileSync(file, JSON.stringify(index));
  return file;
}

/** Smoke and accessibility checks against a production build of sample data. */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    // The installed browser, so there is nothing to download. Set PLAYWRIGHT_CHANNEL=chrome where Edge is absent.
    channel: process.env.PLAYWRIGHT_CHANNEL ?? 'msedge',
  },
  webServer: {
    command: `pnpm build && pnpm start --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 180_000,
    reuseExistingServer: false,
    // An empty repository name wins over any .env file, so these always run on the fixture.
    env: { LEETCODE_INDEX_REPO: '', LEETWINSTON_ALLOW_FIXTURE: '1', LEETWINSTON_FIXTURE: fixtureWithMisses() },
  },
});
