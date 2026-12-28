import { expect, type Page } from '@playwright/test';
import { clearCourse } from './courses.ts';
import { crates, dragMouse, readDetails, swapEvery, swapLevel, waitUntilDrawn } from './level.ts';
import { course, expectMap, stop } from './map.ts';
import { EMPTY, readStored, store } from './save.ts';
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
const without = (levels: typeof EMPTY.levels, id: string) => Object.fromEntries(Object.entries(levels).filter(([each]) => each !== id));

test('a clear leads into the next World with one key, and the results say where', async ({ page }) => {
  await open(page, {}, 'city/1');
  await clear(page);
  const next = results(page).getByRole('link', { name: 'Next: Farmyard' });
  await expect(next).toBeFocused();
  await expect(results(page).getByRole('button', { name: 'Play again' })).toBeVisible();
  await expect(results(page).getByRole('link', { name: 'Back to the Map' })).toBeVisible();
  await page.keyboard.press('Enter');
  await ready(page);
  await expect(page).toHaveTitle(/Farmyard/);
  // A screen reader is told which Level this is.
  await expect(page.locator('h1')).toBeFocused();
  await expect(page.locator('h1')).toContainText('Farmyard');

  await clear(page);
  await results(page).getByRole('link', { name: 'Back to the Map' }).click();
  await expect(stop(page, 'Farmyard')).toBeFocused();
  await expect(page.getByRole('link', { name: 'Play School' })).toBeVisible();
});

test('the clear that opens the next Course says so, and goes on in this one', async ({ page }) => {
  await open(page, clearCourse(1, 6), 'garden/1');
  await clear(page);
  await expect(results(page).getByRole('region', { name: 'What you earned' })).toContainText('Course 2 is now open');
  await expect(results(page).getByRole('link', { name: 'Next: Building site' })).toBeFocused();
});

test('what was left out of a Course comes before the next one', async ({ page }) => {
  await open(page, without(clearCourse(1), 'school/1'), 'haunted-house/1');
  await clear(page);
  await expect(results(page).getByRole('link', { name: 'Next: School' })).toBeFocused();
});

test('the last clear of a Course is celebrated, which can be skipped, and leads into the next Course', async ({ page }) => {
  await open(page, without(clearCourse(1), 'haunted-house/1'), 'haunted-house/1');
  await clear(page);
  const cleared = results(page).getByRole('region', { name: 'Course 1 cleared!' });
  // Seventeen with 2 Stars, and this one with 3.
  await expect(cleared).toContainText('37 of 54 Stars');
  await expect(results(page).getByRole('img', { name: 'Your Avatar jumps for joy, and Nosh throws confetti' })).toBeVisible();
  const next = results(page).getByRole('link', { name: 'Next: City, Course 2' });
  await expect(next).toBeFocused();
  await results(page).getByRole('button', { name: 'Skip' }).press('Enter');
  await expect(results(page).getByRole('button', { name: 'Skip' })).toHaveCount(0);
  await expect(next).toBeFocused();
  await page.keyboard.press('Enter');
  await ready(page);
  await expect(page).toHaveTitle(/City.*2/);
});

test('the last clear of a Finale Course gives its Cosmetic once, and with nothing left after it the main button is the Map', async ({ page }) => {
  await open(page, { ...clearCourse(99), ...without(clearCourse(100), 'city/100') }, 'city/100');
  await clear(page);
  const cleared = results(page).getByRole('region', { name: 'Finale Course 100 cleared!' });
  await expect(cleared).toContainText('Phoenix is yours');
  await expect(results(page).getByRole('link')).toHaveCount(1);
  await expect(results(page).getByRole('link', { name: 'Back to the Map' })).toBeFocused();
  await results(page).getByRole('button', { name: 'Play again' }).click();
  await expect(results(page)).toBeHidden();
  await page.waitForTimeout(600);
  await clear(page);
  await expect(results(page)).toBeVisible();
  await expect(cleared).toHaveCount(0);
  const { progress } = (await readStored(page)) as { progress: typeof EMPTY };
  expect(progress.cosmetics.owned).toEqual(['phoenix']);
});

test('nothing moves in the celebration with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, without(clearCourse(1), 'haunted-house/1'), 'haunted-house/1');
  await clear(page);
  await expect(results(page).getByRole('region', { name: 'Course 1 cleared!' })).toBeVisible();
  await expect(results(page).getByRole('button', { name: 'Skip' })).toHaveCount(0);
});

test('after a failure, trying again stays the main button', async ({ page }) => {
  await swapLevel(page, 'city/1', crates([[20, 20]], { timeLimit: 1 }));
  await open(page, clearCourse(1, 3), 'city/1');
  await dragMouse(page, 20, 0);
  const failed = page.getByRole('dialog', { name: 'Time’s up' });
  await expect(failed.getByRole('button', { name: 'Play again' })).toBeFocused({ timeout: 30_000 });
  await expect(failed.getByRole('link', { name: /^Next/ })).toHaveCount(0);
});

test('a next Level that is not on the device shows its download', async ({ page }) => {
  const held = Promise.withResolvers<void>();
  let isHeld = false;
  await page.route(/\/assets\/(windmill|silo)-/, async (route) => {
    isHeld = true;
    await held.promise;
    await route.continue();
  });
  await open(page, {}, 'city/1');
  await clear(page);
  await results(page).getByRole('link', { name: 'Next: Farmyard' }).click();
  await expect(page.getByRole('progressbar', { name: 'Downloading Farmyard' })).toBeVisible();
  await expect.poll(() => isHeld).toBe(true);
  held.resolve();
  await ready(page);
});

test('the Daily Challenge and an example go on to nothing', async ({ page }) => {
  await store(page, EMPTY);
  await page.goto('/?details#daily');
  await ready(page);
  await clear(page);
  await expect(results(page)).toBeVisible();
  await expect(results(page).getByRole('link', { name: /^Next/ })).toHaveCount(0);
  await results(page).getByRole('link', { name: 'Back to the Map' }).click();
  await expectMap(page, 1);
  await expect(course(page).locator('.count')).toContainText('0 of 18 Levels cleared.');
});
