import { expect, type Page } from '@playwright/test';
import { crates, readDetails, swapEvery, waitUntilDrawn } from './level.ts';
import { stop } from './map.ts';
import { EMPTY, store } from './save.ts';
import { test } from './visit.ts';

const QUICK = crates([[0, -2.5]]);

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
  // Every Level takes one drag to clear.
  await swapEvery(page, QUICK);
});

async function ready(page: Page): Promise<void> {
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 90_000 });
  await waitUntilDrawn(page);
}

async function open(page: Page, levels: typeof EMPTY.levels, id: string): Promise<void> {
  await store(page, { ...EMPTY, levels });
  await page.goto(`/?details#${id}`);
  await ready(page);
}

const results = (page: Page) => page.getByRole('dialog', { name: 'Level cleared' });
/**
 * Steers with the keyboard, because a drag that goes on over the results would take the focus from them. A slow browser
 * can overshoot the crate, so this goes back for it.
 */
async function clear(page: Page): Promise<void> {
  /* oxlint-disable no-await-in-loop -- one step after the other */
  for (let step = 0; step < 60; step += 1) {
    const away = (await readDetails(page)).z + 2.5;
    if (Math.abs(away) < 0.5) break;
    await page.keyboard.press(away > 0 ? 'ArrowUp' : 'ArrowDown', { delay: 60 });
  }
  /* oxlint-enable no-await-in-loop */
  await expect(results(page)).toBeVisible({ timeout: 30_000 });
}

test('a clear leads into the next World with one key, and the results say where', async ({ page }) => {
  await open(page, {}, 'city/1');
  await clear(page);
  const next = results(page).getByRole('link', { name: 'Next: Farmyard' });
  await expect(next).toBeFocused();
  await expect(results(page).getByRole('button', { name: 'Play again' })).toBeVisible();
  await expect(results(page).getByRole('link', { name: 'Back to the Map' })).toBeVisible();
  await page.keyboard.press('Enter');
  // Before anything is measured, so that it isn't the Level that was just cleared.
  await expect(page).toHaveTitle(/Farmyard/);
  await ready(page);
  // A screen reader is told which Level this is.
  await expect(page.locator('h1')).toBeFocused();
  await expect(page.locator('h1')).toContainText('Farmyard');

  await clear(page);
  await results(page).getByRole('link', { name: 'Back to the Map' }).click();
  await expect(stop(page, 'Farmyard')).toBeFocused();
  await expect(page.getByRole('link', { name: 'Play School' })).toBeVisible();
});
