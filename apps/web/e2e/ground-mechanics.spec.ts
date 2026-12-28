import { expect, type Page, test } from '@playwright/test';
import { dragMouse, holdUntil, openLevel, readDetails } from './level.ts';

/** A Level with one crate, which is its Target, and one Mechanic. */
const levelWith = (mechanic: object, crate = { x: -6, z: 0 }) => ({
  version: 1, world: 'testing ground', seed: 1, timeLimit: 90, tierMass: [],
  objects: { 'apple crate': { shape: 'box', size: [1.1, 0.85, 0.9], material: 'wood' } },
  targets: ['apple crate'],
  mechanics: [mechanic],
  layout: { width: 40, depth: 40, placements: [{ kind: 'apple crate', ...crate }] },
});

/** Everything that goes wrong on the page from here on. */
function watch(page: Page): readonly string[] {
  const problems: string[] = [];
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
  page.on('pageerror', (error) => problems.push(error.message));
  return problems;
}

const cleared = (page: Page) => page.getByRole('dialog', { name: 'Level cleared' });

/** Without a graphics card, the game runs slower than the clock, and slower still at a better quality. */
test.beforeEach(async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

test('a current brings a crate to a hole that waits', async ({ page }) => {
  const problems = watch(page);
  await openLevel(page, levelWith({ type: 'current', streams: [{ path: [[-10, 0], [10, 0]] }], speed: 2.4 }));
  await dragMouse(page, 4, 0);
  await expect(cleared(page)).toBeVisible({ timeout: 80_000 });
  expect(problems).toEqual([]);
});

test('the player is told before a wave comes, and it washes a crate into the hole', async ({ page }) => {
  const problems = watch(page);
  await openLevel(page, levelWith({ type: 'waves', shore: 10, reach: 25, first: 4, every: 14, warning: 3, speed: 4 }, { x: 0, z: -6 }));
  const notice = page.getByTestId('wave');
  await expect(notice).toBeHidden();
  await dragMouse(page, 4, 0);
  await expect(notice).toContainText('Here comes a wave!', { timeout: 40_000 });
  await expect(cleared(page)).toBeVisible({ timeout: 80_000 });
  expect(problems).toEqual([]);
});

test('a switch turns its belt round, which brings the crate back', async ({ page }) => {
  const problems = watch(page);
  await openLevel(page, levelWith({ type: 'conveyor', path: [[0, -5], [0, -14]], speed: 1, switch: { x: 0, z: -2 } }, { x: 0, z: -8 }));
  // The belt carries the crate away from the hole until the hole has gone over the plate. A slow browser stops late, which is still in the belt's way.
  await holdUntil(page, 'ArrowUp', ({ z }) => z < -3.6);
  await expect(cleared(page)).toBeVisible({ timeout: 80_000 });
  expect(problems).toEqual([]);
});

test('the hole slides on over ice after the player lets go', async ({ page }) => {
  const problems = watch(page);
  await openLevel(page, levelWith({ type: 'ice', ice: [{ x: 0, z: 0, width: 38, depth: 38 }], grip: 2 }, { x: -12, z: 12 }));
  await holdUntil(page, 'ArrowRight', ({ x }) => x > 1.5);
  const { x } = await readDetails(page);
  await expect(async () => expect((await readDetails(page)).x).toBeGreaterThan(x + 0.6)).toPass({ timeout: 20_000 });
  expect(problems).toEqual([]);
});

test('ghosts are drawn without a fault while they move the furniture', async ({ page }) => {
  const problems = watch(page);
  await openLevel(page, levelWith({ type: 'haunt', ghosts: 2, kinds: ['apple crate'], first: 5, warning: 1, rest: 1, distance: 4 }));
  await dragMouse(page, 4, 0);
  // By now the way in is over, and the ghosts have not come yet.
  await page.waitForTimeout(2000);
  const before = (await readDetails(page)).drawCalls;
  await expect(async () => expect((await readDetails(page)).drawCalls).toBeGreaterThan(before)).toPass({ timeout: 40_000 });
  await page.waitForTimeout(6000);
  expect(problems).toEqual([]);
});
