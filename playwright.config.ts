import { defineConfig } from '@playwright/test';

const PORT = 3100;

/** Smoke and accessibility checks against a production build of the bundled fixture. */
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
    env: { LEETCODE_INDEX_REPO: '', LEETWINSTON_ALLOW_FIXTURE: '1' },
  },
});
