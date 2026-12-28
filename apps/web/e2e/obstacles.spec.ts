import { expect, test } from '@playwright/test';
import { dragMouse, holdUntil, openLevel, readDetails } from './level.ts';

const crate = { shape: 'box', size: [1, 1, 1], material: 'wood' };
const at = (kind: string, x: number, z: number) => ({ kind, x, z });
const level = (changes: object, placements: object[]) => ({
  version: 1, world: 'testing ground', seed: 1, timeLimit: 60, tierMass: [], objects: { crate }, targets: ['crate'],
  ...changes, layout: { width: 40, depth: 40, placements: [at('crate', 15, 15), ...placements] },
});

test('a wall stops the hole, which slides along it', async ({ page }) => {
  await openLevel(page, level({ obstacles: [{ type: 'wall', x: 0, z: -4, length: 16, turn: 20 }] }, []));

  await holdUntil(page, 'ArrowUp', ({ z, x }) => z < -1 && Math.abs(x) > 0.5);

  const { x, z } = await readDetails(page);
  // The near side of the wall, less the hole's radius of 1 m.
  expect((z + 4) * Math.cos(Math.PI / 9) + x * Math.sin(Math.PI / 9)).toBeGreaterThan(1.1);
});

test('a Power-up shows its name and the time it has left, and is gone after starting again', async ({ page }) => {
  await openLevel(page, level({ powerUps: [{ type: 'radar', x: 0, z: -2.5, seconds: 60 }, { type: 'shield', x: 0, z: -4 }] }, []));
  const effects = page.getByRole('list', { name: 'Working now' });
  await expect(effects).toHaveCount(0);

  await holdUntil(page, 'ArrowUp', ({ z }) => z < -2);
  await page.keyboard.press('ArrowUp');
  await expect(effects.getByRole('listitem').filter({ hasText: 'Radar' })).toHaveText(/\d+ s/);

  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(effects).toHaveCount(0);
});

test('Sorting shows the next Target by name and place, and says when one was out of turn', async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
  await openLevel(page, level({ objects: { crate, barrel: crate }, targets: ['crate', 'barrel'], specialRules: [{ type: 'sorting' }] }, [at('barrel', 0, -2.5)]));
  const next = page.locator('.hud [aria-current=step]');
  await expect(next).toContainText('Next');
  await expect(next).toContainText('Crate');

  // It shows for a few seconds only, which a slow computer can spend on the last drag.
  const notice = expect(page.getByRole('main').getByRole('status')).toHaveText('Wrong order: 3 s lost', { timeout: 200_000 });
  // Slowly enough for the barrel to fall in.
  for (let step = 0; step < 12 && (await readDetails(page)).z > -2.2; step += 1) {
    // oxlint-disable-next-line no-await-in-loop
    await dragMouse(page, 0, -page.viewportSize()!.height * 0.03);
    // oxlint-disable-next-line no-await-in-loop
    await page.waitForTimeout(300);
  }

  await notice;
  await expect(next).toContainText('Crate');
});
