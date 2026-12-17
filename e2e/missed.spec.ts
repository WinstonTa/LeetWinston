import { readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function check(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    test.use({ viewport: { width: 375, height: 800 }, colorScheme });

    test('an unsolved problem is listed and shows its attempts', async ({ page }) => {
      await page.goto('/solutions?view=all');
      const list = page.getByRole('region', { name: 'Still working on' });
      await expect(list).toContainText('50 of 66 tests passed');
      await expect(page.locator('tbody tr').filter({ hasText: 'Unsolved Sample' })).toContainText('1 attempt so far');
      await check(page);
      await list.getByRole('link', { name: 'Unsolved Sample' }).click();
      await expect(page.getByRole('heading', { name: 'Attempt 1: Wrong Answer' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Solutions' })).toHaveCount(0);
      await page.getByText('Code from this attempt').click();
      await check(page);
    });
  });
}

test('a solved problem with a miss numbers both in order', async ({ page }) => {
  await page.goto('/solutions?view=all');
  await expect(page.getByRole('heading', { name: 'Unsolved Sample' })).toBeVisible();
  await expect(page.locator('tbody')).toContainText('Still working on it');

  const index = JSON.parse(readFileSync(path.join(os.tmpdir(), 'leetwinston-e2e-index.json'), 'utf8'));
  await page.goto(`/problems/${index.failedAttempts[0].slug}`);
  const timeline = page.getByRole('region', { name: 'Every attempt' });
  const headings = timeline.getByRole('heading', { level: 3 });
  await expect(headings).toHaveText(['Attempt 1: Wrong Answer', 'Attempt 2: Accepted']);
  await timeline.getByRole('button', { name: 'Missed 1' }).click();
  await expect(headings.filter({ visible: true })).toHaveText(['Attempt 1: Wrong Answer']);
  await timeline.getByRole('button', { name: 'Successful 1' }).click();
  await expect(headings.filter({ visible: true })).toHaveText(['Attempt 2: Accepted']);
  await timeline.getByRole('button', { name: 'All 2' }).click();
  await expect(headings.filter({ visible: true })).toHaveCount(2);
  await check(page);
});
