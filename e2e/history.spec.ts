import { readFileSync } from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const index = JSON.parse(readFileSync(path.join(process.cwd(), 'fixtures', 'large.index.json'), 'utf8')) as { activity: { slug: string }[] };
const counts = new Map<string, number>();
for (const a of index.activity) counts.set(a.slug, (counts.get(a.slug) ?? 0) + 1);
const [slug, solves] = [...counts].sort((a, b) => b[1] - a[1])[0]!;

test('a problem solved several times lists every solve', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(`/problems/${slug}`);
  const history = page.getByRole('region', { name: `Solved ${solves} times` });
  await expect(history.getByRole('listitem').filter({ has: page.getByRole('heading', { level: 3 }) })).toHaveCount(solves);
  await history.getByText('Code from this solve').first().click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
