import { expect, test } from '@playwright/test';

test('every model loads and draws at each level of detail', async ({ page }) => {
  // Every model in the game takes minutes to draw without a graphics card, most of all in Firefox.
  test.setTimeout(660_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/?models');

  const status = page.getByRole('status');
  await expect(status).toHaveText(/^[\d,]+ triangles$/, { timeout: 300_000 });
  const high = await status.textContent();
  await page.getByRole('combobox', { name: 'Level of detail' }).selectOption('Low');
  await expect(status).toHaveText(/^[\d,]+ triangles$/, { timeout: 300_000 });
  await expect(status).not.toHaveText(high!);
  await page.getByRole('combobox', { name: 'Model' }).selectOption('Tractor');
  await expect(page.getByText('made for this game')).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
