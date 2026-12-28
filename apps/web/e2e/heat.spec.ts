import { expect, test } from '@playwright/test';
import { dragMouse, holdUntil, openLevel, readDetails } from './level.ts';

const objects = {
  saucepan: { shape: 'box', size: [1.7, 0.85, 1], material: 'metal' },
  'apple crate': { shape: 'box', size: [1.1, 0.85, 0.9], material: 'wood' },
};
const LEVEL = {
  version: 1, world: 'testing ground', seed: 1, timeLimit: 90, tierMass: [], objects, targets: ['apple crate'],
  mechanics: [{ type: 'heat', kinds: ['saucepan'], first: 1, warning: 2, hot: 40, cool: 5, scale: 0.6, seconds: 1 }],
  layout: { width: 24, depth: 24, placements: [{ kind: 'apple crate', x: 9, z: 9 }, { kind: 'saucepan', x: 0, z: -4 }] },
};

/** Without a graphics card, the game runs slower than the clock, and slower still at a better quality. */
test.beforeEach(async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

test('a pan is announced before it is hot, and then Shrinks the hole that touches it for a while', async ({ page }) => {
  await openLevel(page, LEVEL);
  const status = page.getByRole('main').getByRole('status');
  await expect(status).toHaveText('');
  const { width } = await readDetails(page);

  // The heat waits for the first drag, as the timer does.
  await dragMouse(page, 0, -page.viewportSize()!.height * 0.02);
  await expect(status).toContainText('Heating up!', { timeout: 40_000 });
  expect((await readDetails(page)).width).toBeCloseTo(width, 1);
  // Without a graphics card, the game can run many times slower than the clock.
  await expect(status).toHaveText('', { timeout: 40_000 });

  // It is hot now. The hole touches its side and draws back.
  await page.keyboard.down('ArrowUp');
  await expect(async () => expect((await readDetails(page)).width).toBeLessThan(width * 0.75)).toPass({ intervals: [50], timeout: 60_000 });
  await page.keyboard.up('ArrowUp');
  await holdUntil(page, 'ArrowDown', ({ z }) => z > -0.5);
  await expect(async () => expect((await readDetails(page)).width).toBeCloseTo(width, 1)).toPass({ timeout: 60_000 });
});
