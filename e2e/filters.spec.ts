import { expect, test } from '@playwright/test';

const ledger = '#problems tbody a';

test('a shared link opens filtered, and back returns to the same list', async ({ page }) => {
  await page.goto('/solutions?difficulty=Hard&view=all');
  await expect(page.getByRole('button', { name: 'Hard', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#problems tbody td:nth-child(3)').first()).toHaveText('Hard');

  const first = await page.locator(ledger).first().textContent();
  await page.locator(ledger).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(first!);
  await page.getByRole('link', { name: /^Next:/ }).click();
  await expect(page.getByRole('link', { name: `Previous: ${first}` })).toBeVisible();
  await page.getByRole('link', { name: 'Back to the list' }).click();
  await expect(page).toHaveURL(/difficulty=Hard/);
  await expect(page.locator(ledger).first()).toHaveText(first!);
});

test('typing updates the address without losing characters', async ({ page }) => {
  await page.goto('/solutions');
  await page.getByRole('searchbox').pressSequentially('coin change', { delay: 10 });
  await expect(page.getByRole('searchbox')).toHaveValue('coin change');
  await expect(page).toHaveURL(/q=coin\+change/);
});

test('a topic and a heatmap day filter the list', async ({ page }) => {
  await page.goto('/solutions');
  await page.getByRole('link', { name: 'Greedy', exact: true }).click();
  await expect(page).toHaveURL(/topic=Greedy/);
  await expect(page.getByLabel('Topic', { exact: true })).toHaveValue('Greedy');

  const cell = page.locator('rect[data-day]:visible').last();
  const day = await cell.getAttribute('data-day');
  await cell.click();
  await expect(page.getByLabel('Solved on')).toHaveValue(day!);
  await expect(page.locator(ledger).first()).toBeVisible();
});

test('loads a filtered view and a problem without script errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));

  await page.goto('/solutions?difficulty=Medium&view=all');
  await expect(page.getByRole('button', { name: 'Medium' })).toHaveAttribute('aria-pressed', 'true');
  await page.locator(ledger).first().click();
  await expect(page.getByRole('navigation', { name: 'Problems in this list' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('a filtered link from before the pages were split still opens', async ({ page }) => {
  await page.goto('/?difficulty=Hard&view=all');
  await expect(page).toHaveURL(/\/solutions\?difficulty=Hard&view=all/);
});

test('the theme switch flips the colors and is remembered', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/solutions');
  const background = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  const light = await background();
  await page.getByRole('switch', { name: 'Dark mode' }).click();
  expect(await background()).not.toBe(light);
  await page.reload();
  await expect(page.getByRole('switch', { name: 'Dark mode' })).toBeChecked();
  expect(await background()).not.toBe(light);
});
