import { expect, type Page } from '@playwright/test';
import { keep, openMaker, part, readKept, readOnly, selection, swallowAhead } from './maker.ts';
import { test } from './drawn-small.ts';

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

const objects = async (page: Page) => (await readKept(page))!.level.objects;
const spots = async (page: Page) => (await objects(page)).map(({ x, z, turn }) => [x, z, turn]);

const undo = (page: Page) => page.getByRole('button', { name: 'Undo', exact: true });

test('a Level is made from nothing, has a problem fixed, and is cleared', async ({ page }) => {
  await keep(page, []);
  await page.goto('/?details#my-levels');
  await expect(page.getByRole('heading', { name: 'No Levels yet' })).toBeVisible();
  await page.getByRole('button', { name: 'Make a Level' }).click();
  const worlds = page.getByRole('combobox', { name: 'World' });
  // Only those in which a Level has been cleared.
  await expect(worlds.getByRole('option')).toHaveText(['City', 'Beach']);
  await worlds.selectOption('Beach');
  await page.getByRole('radio', { name: /An empty floor/ }).check({ force: true });
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByTestId('floor')).toBeVisible({ timeout: 60_000 });

  // It can't be played yet, and is kept all the same.
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByText('The floor is empty. Add some things for the hole to swallow.')).toBeVisible();
  await page.getByRole('button', { name: /^Show me: The floor is empty/ }).click();
  await page.getByRole('button', { name: 'Crab', exact: true }).click();
  await page.getByRole('button', { name: 'Place it for me' }).click();
  // Away from the middle, where the wall is going to be.
  for (let step = 0; step < 6; step += 1) {
    // oxlint-disable-next-line no-await-in-loop -- one step after another
    await page.getByRole('button', { name: 'Move right' }).click();
  }
  await part(page, 'Check').click();
  await page.getByRole('button', { name: /^Show me: There is no Target/ }).click();
  await page.getByRole('checkbox', { name: 'Crab' }).check({ force: true });

  // A wall right where the hole starts, which the floor has no room for by itself.
  await part(page, 'Add').click();
  await page.getByRole('button', { name: 'Wall', exact: true }).click();
  await page.getByRole('button', { name: 'Place it for me' }).click();
  await expect(selection(page)).toContainText('Wall');
  await page.getByRole('button', { name: 'Longer' }).click();
  await expect(selection(page)).toContainText('5 m long');
  await page.getByRole('button', { name: 'Shorter' }).click();
  await expect(selection(page)).toContainText('4 m long');
  for (let tries = 0; tries < 20; tries += 1) {
    // oxlint-disable-next-line no-await-in-loop -- one step after another
    const { z } = (await readOnly(page)).walls[0]!;
    if (z === 0) break;
    // oxlint-disable-next-line no-await-in-loop
    await page.getByRole('button', { name: z > 0 ? 'Move up' : 'Move down' }).click();
  }
  await part(page, 'Check').click();
  await expect(page.getByText('A wall is where the hole starts, in the middle. Move it away.')).toBeVisible();
  await page.getByRole('button', { name: 'Deselect' }).click();
  await page.getByRole('button', { name: /^Show me: A wall/ }).click();
  await expect(selection(page)).toContainText('Wall');
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('Nothing to fix. The Level is ready to play.').first()).toBeVisible();

  await part(page, 'Level').click();
  await page.getByRole('slider', { name: 'Time limit' }).fill('120');
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByRole('timer')).toHaveText('120', { timeout: 60_000 });
  await swallowAhead(page, 'ArrowRight');
  await page.getByRole('button', { name: 'Back to the Level maker' }).click();

  // Back at the same place, with time to spare.
  await expect(page.getByRole('slider', { name: 'Time limit' })).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('of 120 seconds left');
  await page.getByRole('button', { name: /^Change to \d+ seconds/ }).click();
  await expect.poll(async () => (await readOnly(page)).timeLimit).toBeLessThan(60);
  await undo(page).click();
  await expect.poll(async () => (await readOnly(page)).timeLimit).toBe(120);
});

test('a reload in the middle of an edit loses nothing', async ({ page }) => {
  await openMaker(page);
  await page.getByRole('button', { name: 'Bench', exact: true }).click();
  await page.getByRole('button', { name: 'Place it for me' }).click();
  await selection(page).getByRole('button', { name: 'Turn' }).click();
  const before = await spots(page);
  expect(before).toHaveLength(2);
  await page.reload();
  await expect(page.getByTestId('floor')).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText('2 of 150 things')).toBeVisible();
  expect(await spots(page)).toEqual(before);
});
