import { expect, test } from '@playwright/test';
import { dragMouse, openLevel } from './level.ts';

const LEVEL = {
  version: 1, world: 'testing ground', seed: 1, timeLimit: 90, tierMass: [],
  objects: { 'apple crate': { shape: 'box', size: [1.1, 0.85, 0.9], material: 'wood' } },
  targets: ['apple crate'],
  mechanics: [{ type: 'tide', water: [{ x: 0, z: 0, width: 14, depth: 14 }], direction: 180, runs: 5, slack: 1, warning: 3, speed: 3 }],
  layout: { width: 30, depth: 30, placements: [{ kind: 'apple crate', x: -4, z: 0 }] },
};

test('the player is told before the tide turns, and it then brings a crate back into the hole', async ({ page }) => {
  await openLevel(page, LEVEL);
  const notice = page.getByTestId('tide');
  await page.waitForTimeout(1000);
  await expect(notice).toBeHidden();

  // Hardly a move, so it is the tide that takes the crate away and brings it back.
  await dragMouse(page, 0, -4);
  // Without a graphics card, the game can run many times slower than the clock.
  await expect(notice).toContainText('The tide is turning!', { timeout: 40_000 });
  await expect(page.getByRole('dialog', { name: 'Level cleared' })).toBeVisible({ timeout: 60_000 });
});
