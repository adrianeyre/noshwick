import { expect, test } from '@playwright/test';
import { dragMouse, openLevel, readDetails } from './level.ts';

const LEVEL = {
  version: 1, world: 'testing ground', seed: 1, timeLimit: 90, tierMass: [],
  objects: { 'apple crate': { shape: 'box', size: [1.1, 0.85, 0.9], material: 'wood' } },
  targets: ['apple crate'],
  mechanics: [
    { type: 'conveyor', path: [[-8, -8], [8, -8], [8, 0], [-8, 0]], closed: true, speed: 2 },
    { type: 'conveyor', path: [[4, 9], [4, 0]], speed: 2 },
  ],
  layout: { width: 26, depth: 26, placements: [{ kind: 'apple crate', x: 4, z: 7 }, { kind: 'apple crate', x: 4, z: 3 }] },
};

test('belts bring things round to a hole that waits, and are drawn without a fault', async ({ page }) => {
  const problems: string[] = [];
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
  page.on('pageerror', (error) => problems.push(error.message));
  // Its waits add up to more than an ordinary test may take.
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
  await openLevel(page, LEVEL);
  expect((await readDetails(page)).drawCalls).toBeGreaterThan(0);

  // The hole starts under the belt. One small drag starts the timer, and the belt does the rest.
  await dragMouse(page, 4, 0);
  await expect(page.getByRole('dialog', { name: /cleared/i })).toBeVisible({ timeout: 100_000 });
  expect(problems).toEqual([]);
});
