import { expect, test } from '@playwright/test';
import { dragMouse, openLevel } from './level.ts';

const objects = {
  'hose sprinkler': { shape: 'cylinder', size: [2, 1.7, 2], material: 'plastic' },
  'apple crate': { shape: 'box', size: [1.1, 0.85, 0.9], material: 'wood' },
};
const LEVEL = {
  version: 1, world: 'testing ground', seed: 1, timeLimit: 90, tierMass: [], objects, targets: ['apple crate'],
  mechanics: [{ type: 'sprinkler', kinds: ['hose sprinkler'], reach: 12, speed: 3 }],
  layout: { width: 30, depth: 30, placements: [{ kind: 'hose sprinkler', x: 0, z: -8.5 }, { kind: 'apple crate', x: 0, z: -4.5 }] },
};

test('the water waits for the first drag, and then washes a crate into the hole', async ({ page }) => {
  await openLevel(page, LEVEL);
  const cleared = page.getByRole('dialog', { name: 'Level cleared' });
  await page.waitForTimeout(1500);
  await expect(cleared).toBeHidden();

  // Hardly a move, so it is the water that brings the crate.
  await dragMouse(page, 0, -4);
  // Without a graphics card, the game can run many times slower than the clock.
  await expect(cleared).toBeVisible({ timeout: 40_000 });
});
