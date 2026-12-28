import { expect, test } from '@playwright/test';
import { holdUntil, openLevel } from './level.ts';

const crate = { shape: 'box', size: [1, 1, 1], material: 'wood' };
const cover = { shape: 'box', size: [1.3, 1.1, 1.3], material: 'soft' };
/** Two crates, one of them beneath a cover ahead of the hole, in a room so small that the hole soon covers all of it. */
const LEVEL = {
  version: 1, world: 'testing ground', seed: 1, timeLimit: 90, tierMass: [], objects: { crate, cover }, targets: ['crate'],
  mechanics: [{ type: 'hide', under: ['cover'], leap: 0.3 }],
  layout: { width: 7, depth: 7, placements: [{ kind: 'crate', x: 2.3, z: 2.3 }, { kind: 'cover', x: 0, z: -2.2 }, { kind: 'crate', x: 0, z: -2.2 }] },
};

test('a hidden Target counts from the start, and can be swallowed once its cover has gone', async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
  await openLevel(page, LEVEL);
  await expect(page.getByRole('list', { name: 'Targets left' })).toContainText('Crate2');

  await holdUntil(page, 'ArrowUp', ({ z }) => z < -1.8);
  // The cover falls in, and the crate leaps out to somewhere else. Go round the room until both crates are found.
  const cleared = page.getByRole('dialog', { name: 'Level cleared' });
  const timer = page.getByRole('timer');
  for (let turn = 0; turn < 24 && !(await cleared.isVisible()); turn += 1) {
    const key = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'][turn % 4]!;
    await page.keyboard.down(key);
    // One to two seconds of the game, which is enough to cross the room.
    const until = Number(await timer.textContent()) - 2;
    await expect.poll(async () => (await cleared.isVisible()) || Number(await timer.textContent()) <= until, { timeout: 60_000, intervals: [100] }).toBe(true);
    await page.keyboard.up(key);
  }
  await expect(cleared).toBeVisible();
});
