import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WIDTHS = [375, 768, 1280];
const SCHEMES = ['light', 'dark'] as const;

async function problemPath(page: Page): Promise<string> {
  await page.goto('/solutions');
  const href = await page.locator('tbody a').first().getAttribute('href');
  return href!;
}

async function check(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, 'page scrolls sideways').toBeLessThanOrEqual(0);
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
}

for (const width of WIDTHS) {
  for (const colorScheme of SCHEMES) {
    test.describe(`${width}px ${colorScheme}`, () => {
      test.use({ viewport: { width, height: 800 }, colorScheme });

      test('the landing page fits and passes axe', async ({ page }) => {
        await page.goto('/');
        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
        await check(page);
      });

      test('the solutions page fits and passes axe', async ({ page }) => {
        await page.goto('/solutions');
        await expect(page.getByRole('heading', { name: 'Problems', exact: true })).toBeVisible();
        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
        await check(page);
      });

      test('a problem page fits and passes axe', async ({ page }) => {
        await page.goto(await problemPath(page));
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await check(page);
      });
    });
  }
}
