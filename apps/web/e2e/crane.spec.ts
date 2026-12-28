import { expect, test } from '@playwright/test';
import { dragMouse, openLevel } from './level.ts';

const objects = {
  'cement bag': { shape: 'box', size: [1.1, 0.5, 0.8], material: 'soft' },
  'apple crate': { shape: 'box', size: [1.1, 0.85, 0.9], material: 'wood' },
};
const LEVEL = {
  version: 1, world: 'testing ground', seed: 1, timeLimit: 90, tierMass: [], objects, targets: ['cement bag', 'apple crate'],
  mechanics: [{ type: 'crane', x: 10, z: -16, path: [[0, -16], [0, 0.5]], loads: ['cement bag'], drops: [{ x: 0, z: 0 }], first: 0.5, speed: 8, warning: 3 }],
  layout: { width: 24, depth: 24, placements: [{ kind: 'apple crate', x: 9, z: 9 }, { kind: 'cement bag', x: 0, z: 0 }] },
};

test('a crane says where its load is coming down, and a hole that waits there swallows it', async ({ page }) => {
  // Its waits add up to more than an ordinary test may take.
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
  await openLevel(page, LEVEL);
  const status = page.getByRole('main').getByRole('status');
  await expect(status).toHaveText('');
  const targets = page.getByRole('list', { name: 'Targets left' });
  await expect(targets).toContainText('Cement bag1');

  // The crane waits for the first drag, as the timer does.
  await dragMouse(page, 0, -page.viewportSize()!.height * 0.004);
  // Without a graphics card, the game can run many times slower than the clock.
  await expect(status).toContainText('Load coming down!', { timeout: 40_000 });
  await expect(targets).toContainText('Cement bag1');
  await expect(targets).not.toContainText('Cement bag1', { timeout: 40_000 });
  await expect(status).toHaveText('', { timeout: 20_000 });
});
