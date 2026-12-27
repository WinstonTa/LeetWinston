import { expect, test } from '@playwright/test';

test('the landing page links to the extension', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Get LeetResume' })).toHaveAttribute('href', 'https://github.com/WinstonTa/LeetResume#install');
  await expect(page.getByText('not published yet')).toHaveCount(0);
});
