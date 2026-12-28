import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { expect, type Page } from '@playwright/test';
import { crates, readDetails, swallowNearest, swapLevel, waitUntilDrawn } from './level.ts';
import { stop } from './map.ts';
import { clears, EMPTY, readStored, store } from './save.ts';
import { test } from './visit.ts';

const SOON = new Date().getFullYear();

test.beforeEach(async ({ page }) => {
  test.slow();
  // The smallest files, because everything that a Level draws is downloaded.
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

/** Opens a Level, which is the City's first unless another is named, swapped for one that is quick to clear. */
async function openFirst(page: Page, level: object, id = 'city/1'): Promise<void> {
  await swapLevel(page, id, level);
  await page.goto(`/?details#${id}`);
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 60_000 });
  await waitUntilDrawn(page);
}

const coins = (page: Page, count: number) => expect(page.getByRole('banner')).toContainText(`${count} Coin`);

test('a clear pays Coins, says why, and is still there after closing the page', async ({ page, context }) => {
  await page.addInitScript(() => {
    const asked = { count: 0 };
    Object.assign(window, { asked });
    if (!navigator.storage) return;
    // On the prototype, because WebKit can make `navigator.storage` anew and forget what was set on it.
    const manager = Object.getPrototypeOf(navigator.storage) as StorageManager;
    manager.persisted = async () => false;
    manager.persist = async () => {
      asked.count += 1;
      return true;
    };
  });
  const readAsked = () => page.evaluate(() => (window as unknown as { asked: { count: number } }).asked.count);
  await openFirst(page, crates([[0, -2.5]]));
  expect(await readAsked()).toBe(0);
  await swallowNearest(page);

  const dialog = page.getByRole('dialog', { name: 'Level cleared' });
  const rewards = dialog.getByRole('region', { name: 'What you earned' });
  await expect(rewards).toContainText('First clear+20 Coins');
  await expect(rewards).toContainText('2nd Star+10 Coins');
  await expect(rewards).toContainText('3rd Star+10 Coins');
  await expect(rewards).toContainText('Achievement: First bite+25 Coins');
  await expect(rewards).toContainText(/\d+ Coins in total/);
  if (await page.evaluate(() => 'storage' in navigator)) expect(await readAsked()).toBe(1);

  // Again, with nothing new.
  await dialog.getByRole('button', { name: 'Play again' }).click();
  await expect(dialog).toBeHidden();
  // The details are only updated a few times a second, so at first they still say where the hole was.
  await expect.poll(async () => (await readDetails(page)).z).toBeGreaterThan(-0.5);
  await swallowNearest(page);
  await expect(dialog).toContainText('No Coins this time');
  await dialog.getByRole('link', { name: 'Back to the Map' }).click();

  await expect(page.getByRole('link', { name: 'City Cleared, 3 of 3 Stars' })).toBeFocused();
  const total = Number(/(\d+) Coins/.exec((await page.getByRole('banner').textContent())!)![1]);
  // 40 for the clear, and 25 for each of First bite, Star-struck and Light lunch.
  expect(total).toBe(115);

  await page.close();
  const later = await context.newPage();
  await later.goto('/');
  await coins(later, total);
  await expect(later.getByRole('link', { name: 'City Cleared, 3 of 3 Stars' })).toBeVisible();
  await expect(later.getByRole('link', { name: 'Farmyard Next' })).toBeVisible();
  const { progress } = (await readStored(later)) as { progress: typeof EMPTY };
  expect(progress.levels['city/1']).toEqual({ stars: 3, score: 133 });
  expect(progress.days).toHaveLength(1);
});

test('progress can be exported, cleared and imported again', async ({ page }, info) => {
  await store(page, { ...EMPTY, levels: clears('city', 2), coins: 77, album: ['taxi'], days: [`${SOON}-01-01`] });
  await expect(page.getByText('Clearing your browser’s data deletes your progress.')).toBeVisible();
  const waiting = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export progress' }).click();
  const download = await waiting;
  expect(download.suggestedFilename()).toMatch(/^noshwick-progress-\d{4}-\d\d-\d\d\.json$/);
  const file = info.outputPath('progress.json');
  await download.saveAs(file);

  await page.evaluate(() => new Promise((done) => indexedDB.deleteDatabase('noshwick').addEventListener('success', done)));
  await page.reload();
  await coins(page, 0);

  // A file that has been changed is refused, and so is one from a newer version.
  const contents = await readFile(file, 'utf8');
  const changed = info.outputPath('changed.json');
  await writeFile(changed, contents.replace('"coins": 77', '"coins": 7777'));
  const input = page.getByLabel('Import progress', { exact: true }).and(page.locator('input'));
  await input.setInputFiles(changed);
  await expect(page.getByText('This file can’t be used.')).toBeVisible();
  await expect(page.getByRole('dialog')).toBeHidden();
  await coins(page, 0);

  await input.setInputFiles(file);
  const dialog = page.getByRole('dialog', { name: 'Replace your progress?' });
  await expect(dialog.getByRole('row', { name: 'Coins 0 77' })).toBeVisible();
  await expect(dialog.getByRole('row', { name: 'Levels cleared 0 2' })).toBeVisible();
  await dialog.getByRole('button', { name: 'Keep what I have' }).click();
  await coins(page, 0);
  await input.setInputFiles(file);
  await dialog.getByRole('button', { name: 'Replace' }).click();
  await coins(page, 77);
  await expect(page.getByText('Your progress has been imported.')).toBeVisible();
  await page.reload();
  await coins(page, 77);
});

test('progress that was exported before there were Courses keeps every result, on the Levels’ new numbers', async ({ page }) => {
  await page.goto('/#settings');
  await page.getByLabel('Import progress', { exact: true }).and(page.locator('input')).setInputFiles(fileURLToPath(new URL('saves/before-courses.json', import.meta.url)));
  const dialog = page.getByRole('dialog', { name: 'Replace your progress?' });
  await expect(dialog.getByRole('row', { name: 'Coins 0 345' })).toBeVisible();
  await expect(dialog.getByRole('row', { name: 'Levels cleared 0 8' })).toBeVisible();
  await dialog.getByRole('button', { name: 'Replace' }).click();
  await coins(page, 345);

  // Cleared Levels stay open, although their Courses are locked.
  for (const [number, stars] of [[1, 3], [2, 2], [5, 3], [8, 1], [10, 2]] as const) {
    /* oxlint-disable no-await-in-loop -- one Course after the other */
    await page.goto(`/#course/${number}`);
    await expect(page.getByRole('link', { name: `City Cleared, ${stars} of 3 Stars` })).toBeVisible();
    /* oxlint-enable no-await-in-loop */
  }
  await page.goto('/#course/8');
  await expect(page.getByRole('link', { name: 'School Cleared, 2 of 3 Stars' })).toBeVisible();
  await expect(stop(page, 'Farmyard')).toContainText('Locked');
  const { progress } = (await readStored(page)) as { progress: typeof EMPTY };
  expect(progress.levels).toEqual({
    'city/1': { stars: 3, score: 1100 },
    'city/2': { stars: 2, score: 1200 },
    'city/5': { stars: 3, score: 1300 },
    'city/8': { stars: 1, score: 1400 },
    'city/10': { stars: 2, score: 1500 },
    'farmyard/1': { stars: 1, score: 2100 },
    'farmyard/5': { stars: 3, score: 2300 },
    'school/8': { stars: 2, score: 3400 },
  });
  expect(progress).toMatchObject({ coins: 345, achievements: ['first-bite', 'giant-appetite', 'whole-helping'], endless: { city: { score: 5200, wave: 4 } }, daily: { '2026-12-24': 900 } });
});

test('a damaged save is reported and kept, and the player can go on', async ({ page }) => {
  const damaged = { version: 1, coins: 'lots' };
  await store(page, damaged);
  await expect(page.getByRole('heading', { name: 'Your progress can’t be read' })).toBeVisible();
  // Nothing happens to it by itself.
  await page.goto('/#city/1');
  await expect(page.getByRole('heading', { name: 'Your progress can’t be read' })).toBeVisible();
  expect(await readStored(page)).toEqual({ progress: damaged });
  const waiting = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save a copy of it' }).click();
  await waiting;

  await page.goto('/#');
  await page.getByRole('button', { name: 'Start again' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Start again' }).click();
  await expect(stop(page, 'City')).toBeVisible();
  const kept = await readStored(page);
  expect(kept['progress']).toEqual(EMPTY);
  expect(Object.entries(kept).filter(([name]) => name.startsWith('set aside')).map(([, value]) => value)).toEqual([damaged]);
});

test('a Cosmetic can be previewed, bought and used in a Level', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await store(page, { ...EMPTY, coins: 60 });
  await page.goto('/#shop');
  await page.getByRole('button', { name: 'Lava' }).click();
  await expect(page.getByRole('img', { name: 'The hole with Lava' })).toBeVisible();
  await expect(page.getByText('You need 40 more Coins.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Buy for 100 Coins' })).toBeDisabled();

  await page.getByRole('button', { name: 'Halo' }).click();
  await page.getByRole('button', { name: 'Buy for 50 Coins' }).click();
  const dialog = page.getByRole('dialog', { name: 'Buy Halo?' });
  await expect(dialog).toContainText('leaves you with 10');
  await dialog.getByRole('button', { name: 'Not now' }).click();
  await coins(page, 60);
  await page.getByRole('button', { name: 'Buy for 50 Coins' }).click();
  await dialog.getByRole('button', { name: 'Buy for 50 Coins' }).click();
  await expect(page.getByRole('button', { name: 'Halo' })).toContainText('In use');
  // 10 are left, and Dressed up gives 25.
  await coins(page, 35);
  await expect(page.getByTestId('toasts')).toContainText('Achievement: Dressed up');
  // A script can reload within milliseconds of buying, before the browser has written anything.
  await expect.poll(async () => (await readStored(page))['progress']).toMatchObject({ coins: 35 });
  await page.reload();
  await expect(page.getByRole('button', { name: 'Halo' })).toContainText('In use');

  await openFirst(page, crates([[0, -2.5]]));
  await swallowNearest(page);
  await expect(page.getByRole('dialog', { name: 'Level cleared' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('what is swallowed is in the Album even if the Level is failed, and can be seen in 3D', async ({ page }) => {
  // A bench falls in at once, and the taxi is out of reach.
  const level = crates([[20, 20]], { timeLimit: 3 });
  const objects = { bench: { shape: 'box', size: [1.1, 1.1, 1.1], material: 'wood' }, taxi: { shape: 'box', size: [2, 1.5, 4], material: 'metal' } };
  Object.assign(level, { objects, targets: ['taxi'] });
  Object.assign(level.layout, { placements: [{ kind: 'bench', x: 0, z: 0 }, { kind: 'taxi', x: 20, z: 20 }] });
  await openFirst(page, level);
  await page.keyboard.press('ArrowLeft', { delay: 300 });
  await expect(page.getByRole('dialog', { name: 'Time’s up' })).toBeVisible({ timeout: 30_000 });
  await page.getByRole('link', { name: 'Back to the Map' }).click();
  await page.getByRole('link', { name: 'Album' }).click();

  await expect(page.getByText(/You have found 1 of \d+ kinds/)).toBeVisible();
  const page1 = page.getByRole('region', { name: 'City' });
  await expect(page1.getByRole('button')).toHaveText(['Bench']);
  await expect(page1.getByText('Not found yet').first()).toBeVisible();
  await expect.poll(() => page1.locator('.unfound img').count(), { timeout: 60_000 }).toBeGreaterThan(20);
  await page1.getByRole('button', { name: 'Bench' }).click();
  const dialog = page.getByRole('dialog', { name: 'Bench' });
  await expect(dialog.locator('[data-status=ready] canvas')).toBeVisible({ timeout: 60_000 });
  await dialog.getByRole('slider', { name: 'Turn' }).press('ArrowRight');
  await expect(dialog.getByRole('slider', { name: 'Turn' })).toHaveValue('21');
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toBeHidden();
});

test('every achievement has a 3D model, which is grey until it is earned', async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
  await store(page, { ...EMPTY, achievements: ['first-bite'] });
  await page.goto('/#achievements');
  const pictures = page.locator('.award img');
  await expect(pictures).toHaveCount(23, { timeout: 120_000 });
  await expect(page.locator('.award img.dull')).toHaveCount(22);

  const card = (name: string) => page.getByRole('listitem').filter({ has: page.getByRole('heading', { name }) });
  await expect(card('First bite').locator('img')).toHaveCSS('filter', 'none');
  await expect(card('First bite')).not.toContainText('Not earned yet');
  await expect(card('Big eater').locator('img')).toHaveCSS('filter', /grayscale\(1\)/);
  await expect(card('Big eater')).toContainText('Not earned yet');

  for (const [name, filter, state] of [['First bite', 'none', 'Earned'], ['Big eater', /grayscale\(1\)/, 'Not earned yet']] as const) {
    /* oxlint-disable no-await-in-loop -- one is open at a time */
    // Anywhere on the card will do.
    await card(name).click({ position: { x: 20, y: (await card(name).boundingBox())!.height - 12 } });
    const dialog = page.getByRole('dialog', { name });
    await expect(dialog.locator('[data-status=ready] canvas')).toBeVisible({ timeout: 60_000 });
    await expect(dialog.locator('canvas')).toHaveCSS('filter', filter);
    await expect(dialog).toContainText(state);
    await dialog.getByRole('slider', { name: 'Turn' }).press('ArrowRight');
    await expect(dialog.getByRole('slider', { name: 'Turn' })).toHaveValue('343');
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
    /* oxlint-enable no-await-in-loop */
  }
});

test('achievements and milestones are shown in advance, and every screen fits', async ({ page }) => {
  await store(page, { ...EMPTY, achievements: ['first-bite'], days: [`${SOON}-01-01`] });
  await page.goto('/#achievements');
  await expect(page.getByText('You have earned 1 of 23. Each gives 25 Coins.')).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'First bite' }).getByRole('img', { name: 'Earned' })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Star-struck' })).toContainText('Not possible in Relaxed Mode');
  await expect(page.getByText('You have played on 1 day.')).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: '30 Days Played' })).toContainText('Night sky, a skin');
  for (const screen of ['', 'avatar', 'album', 'shop', 'achievements', 'settings']) {
    // oxlint-disable-next-line no-await-in-loop
    await page.goto(`/#${screen}`);
    // oxlint-disable-next-line no-await-in-loop
    await expect(page.getByRole('contentinfo')).toBeVisible();
    // oxlint-disable-next-line no-await-in-loop
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), screen).toBeLessThanOrEqual(0);
  }
});
