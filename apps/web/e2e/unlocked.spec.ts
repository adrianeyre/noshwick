import { expect } from '@playwright/test';
import { course, expectMap } from './map.ts';
import { EMPTY, readStored, store } from './save.ts';
import { test } from './visit.ts';

const KEY = 'Shift+Backquote';

test('Shift and ` unlock everything, and lock it again', async ({ page }) => {
  await store(page, EMPTY);
  await page.goto('/#course/2');
  const toasts = page.getByTestId('toasts');
  // The game listens for keys once the Map is there.
  await expectMap(page, 2);
  await expect(course(page).locator('a.stop')).toHaveCount(0);

  await page.keyboard.press(KEY);
  await expect(toasts).toContainText('Everything is unlocked');
  await expect(course(page).locator('a.stop')).toHaveCount(18);

  // It stays on from screen to screen.
  await page.goto('/#shop');
  await page.getByRole('button', { name: 'Halo' }).click();
  await page.getByRole('button', { name: 'Use', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Halo' })).toContainText('In use');
  await page.goto('/#album');
  await expect(page.locator('.tile.unfound')).toHaveCount(0);

  await page.keyboard.press(KEY);
  await expect(toasts).toContainText('Only what you have earned');
  await expect(toasts).not.toContainText('Everything is unlocked');
  await expect(page.locator('.tile.unfound')).not.toHaveCount(0);
  await page.goto('/#course/2');
  await expectMap(page, 2);
  await expect(course(page).locator('a.stop')).toHaveCount(0);
  expect((await readStored(page))['progress']).toEqual(EMPTY);
});

test('a locked Level opens at once, and stays open when everything is locked again', async ({ page }) => {
  await page.goto('/#city/2');
  const locked = page.getByRole('heading', { name: 'This Level is locked' });
  await expect(locked).toBeVisible();
  await page.keyboard.press(KEY);
  // Its World is downloaded first, which takes as long as it takes.
  await expect(page.getByRole('heading', { level: 1, name: /City/ })).toBeAttached();
  await page.keyboard.press(KEY);
  await expect(page.getByTestId('toasts')).toContainText('Only what you have earned');
  await expect(page.getByRole('heading', { level: 1, name: /City/ })).toBeAttached();
  await expect(locked).toHaveCount(0);
});
