import { expect, test } from '@playwright/test';

const content = (name: string) => `meta[property="${name}"]`;

test('pages carry share cards that resolve to images', async ({ page, request }) => {
  await page.goto('/solutions');
  const first = await page.locator('#problems tbody a').first().getAttribute('href');
  for (const path of ['/', '/solutions', first!]) {
    await page.goto(path);
    const image = await page.locator(content('og:image')).first().getAttribute('content');
    const url = new URL(image!);
    const response = await request.get(url.pathname + url.search);
    expect(response.headers()['content-type']).toBe('image/png');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${path === '/' ? '' : path}/?$`));
  }
});

test('lists every page for crawlers', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap.match(/<loc>/g)!.length).toBe(153); // 150 solved, the unsolved sample, and the two main pages
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: ');
});
