import { expect, type Page } from '@playwright/test';
import { ID, keep, readKept } from './maker.ts';
import { test } from './drawn-small.ts';

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

const list = (page: Page) => page.locator('.my-levels').getByRole('listitem');
const names = (page: Page) => list(page).getByRole('heading');

test('Levels are renamed, copied and deleted, and deleting asks first', async ({ page }) => {
  await keep(page, [{}, { id: 'efgh5678', name: 'Rainy day' }]);
  await page.goto('/#my-levels');
  await expect(names(page)).toHaveText(['Busy Street', 'Rainy day']);

  await page.getByRole('button', { name: 'Rename: Busy Street' }).click();
  await page.getByLabel('Private name').fill('For Sam');
  await page.getByLabel('Private name').press('Enter');
  await expect(names(page)).toHaveText(['For Sam', 'Rainy day']);
  await page.getByRole('button', { name: 'Copy: For Sam' }).click();
  await expect(names(page)).toHaveText(['For Sam (copy)', 'For Sam', 'Rainy day']);

  await page.getByRole('button', { name: 'Delete: Rainy day' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete Rainy day?' });
  await dialog.getByRole('button', { name: 'Keep it' }).click();
  await expect(names(page)).toHaveCount(3);
  await page.getByRole('button', { name: 'Delete: Rainy day' }).click();
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Rainy day deleted' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Make a Level' })).toBeFocused();
  await page.reload();
  await expect(names(page)).toHaveText(['For Sam (copy)', 'For Sam']);
  expect((await readKept(page))!.name).toBe('For Sam');
});

test('one damaged Level affects no other', async ({ page }) => {
  await keep(page, [{}, { id: 'efgh5678', name: 'Rainy day' }]);
  await page.evaluate((id) => localStorage.setItem(`noshwick.my-level.${id}`, '{"level":'), ID);
  await page.goto('/#my-levels');
  await expect(names(page)).toHaveText(['Rainy day']);
  await expect(page.getByText('One Level can’t be read. Nothing has been deleted')).toBeVisible();
});
