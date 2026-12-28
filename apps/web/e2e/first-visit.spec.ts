import { readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import { dragMouse, readDetails } from './level.ts';
import { test } from './visit.ts';

interface Placement {
  readonly kind: string;
  readonly x: number;
  readonly z: number;
}

const { layout } = JSON.parse(readFileSync(new URL('../../../packages/levels/worlds/city/1.json', import.meta.url), 'utf8')) as { layout: { placements: readonly Placement[] } };
// Recording every tap would slow the player down too much.
test.use({ trace: 'off' });

/** The small things ahead of the start, from the nearest to the furthest. */
const TRAIL = layout.placements.filter(({ kind, x, z }) => ['pigeon', 'parcel', 'litter bin', 'flower tub'].includes(kind) && Math.abs(x) < 3 && z < -2 && z > -6).toSorted((a, b) => b.z - a.z);
const limit = (value: number, least: number, most: number) => Math.max(least, Math.min(most, value));

/** Taps a place, as someone does who looks at the screen, and returns whether the hole was there already. */
async function stepTo(page: Page, x: number, z: number): Promise<boolean> {
  const { width, height } = page.viewportSize()!;
  const { screen, ...at } = await readDetails(page);
  const [across, along] = [x - at.x, z - at.z];
  if (Math.hypot(across, along) < 0.35) return true;
  // Clear of the buttons at the top and of the measurements at the bottom.
  const left = limit((screen.left + screen.right) / 2 + (across * (screen.right - screen.left)) / at.width, width * 0.05, width * 0.95);
  const top = limit((screen.top + screen.bottom) / 2 + (along * (screen.bottom - screen.top)) / at.width, height * 0.25, height * 0.85);
  await page.mouse.click(left, top);
  return false;
}

/** The details are measured four times a second. */
const LOOK_AGAIN = 300;

/* oxlint-disable no-await-in-loop -- it is played a step at a time */
test('a new player can start, move and clear the first Level without being told how', async ({ page }) => {
  test.setTimeout(240_000);
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
  await page.goto('/?details');
  // One tap opens the Level, and the next touch already steers.
  await page.getByRole('link', { name: 'Play City' }).click();
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 60_000 });
  await expect(page.getByRole('heading', { name: 'Swallow these' })).toBeVisible();

  // Whoever finds out by themselves is never told.
  const hint = page.getByText('Drag or tap');
  await expect(hint).toBeHidden();
  await expect(hint).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId('details')).toContainText('draw calls', { timeout: 20_000 });
  const goTo = async (x: number, z: number) => {
    for (let look = 0; look < 40 && !(await stepTo(page, x, z)); look += 1) await page.waitForTimeout(LOOK_AGAIN);
  };
  await goTo(0.2, -2.2);
  await expect(hint).toBeHidden();

  // The trail of small things leads to the next Tier.
  for (const { x, z } of TRAIL) await goTo(x, z);
  await expect(page.getByText(/^Tier [23] of 3$/)).toBeVisible();

  // Then the Targets fit: first the benches, and after them the taxis, which come round by themselves.
  const cleared = page.getByRole('dialog', { name: 'Level cleared' });
  const details = page.getByTestId('details');
  let turn = 0;
  while (!(await page.getByRole('dialog').isVisible())) {
    const place = /nearest Target at (-?[\d.]+), (-?[\d.]+)/.exec((await details.textContent()) ?? '');
    // One that rests on the rim falls in once the hole moves a little.
    if (place && (await stepTo(page, Number(place[1]), Number(place[2])))) await dragMouse(page, turn % 2 ? 24 : -24, turn % 4 > 1 ? 24 : -24);
    turn += 1;
    await page.waitForTimeout(LOOK_AGAIN);
  }
  await expect(cleared).toBeVisible();
  // And one more tap goes on.
  await expect(cleared.getByRole('link', { name: 'Next: Farmyard' })).toBeFocused();
});
/* oxlint-enable no-await-in-loop */

test('the first Level opens before its better models are there, and never the others', async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'medium'));
  const held = Promise.withResolvers<void>();
  // Only a closer look needs more detail.
  await page.route(/\/assets\/[a-z-]+-medium-/, async (route) => {
    await held.promise;
    await route.continue();
  });
  await page.goto('/#city/1');
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 60_000 });
  await page.goto('/?unlocked#city/2');
  await expect(page.getByRole('progressbar')).toBeVisible();
  await expect(page.getByRole('timer')).toBeHidden();
  held.resolve();
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 60_000 });
});
