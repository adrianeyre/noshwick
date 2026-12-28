import { expect, test } from '@playwright/test';
import { dragMouse, openLevel, readDetails, waitForTimer } from './level.ts';

const crate = { shape: 'box', size: [1, 1, 1], material: 'wood' };
const LEVEL = {
  version: 1, world: 'testing ground', seed: 1, timeLimit: 90, tierMass: [], objects: { crate }, targets: ['crate'],
  mechanics: [{ type: 'bell', first: 2, every: 60, warning: 4, speed: 2, people: ['pupil red', 'pupil blue'], crowds: [{ path: [[-13, -4], [13, -4]], size: 24 }] }],
  layout: { width: 24, depth: 24, placements: [{ kind: 'crate', x: 9, z: 9 }] },
};

test('a bell is announced before its crowd comes out, and the crowd holds the hole back', async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
  await openLevel(page, LEVEL);
  const status = page.getByRole('main').getByRole('status');
  await expect(status).toHaveText('');

  // The bell waits for the first drag, as the timer does.
  await dragMouse(page, 0, -page.viewportSize()!.height * 0.02);
  await expect(status).toContainText('The bell is ringing!', { timeout: 60_000 });
  // It rings from the 2nd second to the 6th.
  await expect(status).toHaveText('', { timeout: 60_000 });

  // By now the crowd is passing, and takes up the ground from 1.4 m either side of its path.
  await waitForTimer(page, 75);
  await page.keyboard.down('ArrowUp');
  await waitForTimer(page, 73);
  const { z } = await readDetails(page);
  await page.keyboard.up('ArrowUp');
  expect(z).toBeLessThan(-0.5);
  expect(z).toBeGreaterThan(-4);
});
