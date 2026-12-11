import { expect, test } from '@playwright/test';

test('the production page loads the calculator without browser errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  const response = await page.goto('/');
  expect(response?.ok()).toBe(true);
  await expect(page).toHaveTitle('TypeScript calculator');
  await expect(page.locator('#app')).toHaveText('2 + 3 = 5');
  await page.reload();
  await expect(page.locator('#app')).toHaveText('2 + 3 = 5');
  expect(errors).toEqual([]);
});
