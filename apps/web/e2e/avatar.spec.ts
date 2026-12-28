import { expect, test, type Page } from '@playwright/test';
import { crates, openLevel, readDetails, swallowNearest } from './level.ts';

const scene = (page: Page) => page.getByTestId('scene');

async function photograph(page: Page, name: string): Promise<void> {
  await test.info().attach(name, { body: await page.screenshot(), contentType: 'image/png' });
}

test('the Avatar flies beside the hole at the first and the last Tier', async ({ page }) => {
  test.slow();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  // One crate is enough to reach the last Tier.
  await openLevel(page, crates([[0, -2.5], [20, 20]], { tierMass: [0.25, 0.25, 0.25, 0.25, 0.25] }));
  await expect(scene(page)).toHaveAttribute('data-avatar', 'drawn', { timeout: 60_000 });
  await photograph(page, 'first Tier');

  await swallowNearest(page);
  await expect(page.getByText('Tier 6 of 6')).toBeVisible({ timeout: 30_000 });
  await expect(async () => expect((await readDetails(page)).width).toBeGreaterThan(8.9)).toPass();
  await photograph(page, 'last Tier');
  await expect(scene(page)).toHaveAttribute('data-avatar', 'drawn');
  expect(errors).toEqual([]);
});

test('a Level can be played without the Avatar if it cannot be downloaded', async ({ page }) => {
  test.slow();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  let blocked = 0;
  await page.route(/\/(body|hair-[a-z]+|wizard)-(high|medium|low)-[^/]*\.glb/, (route) => {
    blocked += 1;
    return route.abort();
  });
  await openLevel(page, crates([[0, -2.5]]));
  await expect(scene(page)).toHaveAttribute('data-avatar', 'missing', { timeout: 60_000 });
  expect(blocked).toBeGreaterThan(0);

  await swallowNearest(page);
  await expect(page.getByRole('dialog', { name: 'Level cleared' })).toBeVisible({ timeout: 45_000 });
  expect(errors).toEqual([]);
});

const OUTFITS = ['Wizard', 'Knight', 'Pirate', 'Astronaut', 'Viking', 'Ninja', 'Explorer', 'Chef', 'Superhero', 'Robot', 'Dinosaur', 'Jester', 'Firefighter', 'Detective'];

test('every Outfit is tried in the viewer', async ({ page }) => {
  await page.goto('/?avatar&detail=low');
  await expect(page.getByRole('combobox', { name: 'Outfit' }).locator('option')).toHaveText(['None', ...OUTFITS]);
});

// One test for each, because all of them together take too long without a graphics card.
for (const outfit of OUTFITS) {
  test(`the viewer plays every animation of the ${outfit} on the smallest and largest body shapes`, async ({ page }) => {
    test.slow();
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/?avatar&detail=low&outfit=wizard');
    const ready = page.locator('[data-ready=true]');
    await expect(ready).toBeVisible({ timeout: 60_000 });
    const motions = page.getByRole('combobox', { name: 'Animation' });
    const names = await motions.locator('option').allTextContents();
    expect(names).toEqual(['Idle', 'Hover', 'Happy', 'Surprised', 'Celebrate', 'Disappointed']);

    await page.getByRole('combobox', { name: 'Outfit' }).selectOption(outfit);
    /* oxlint-disable no-await-in-loop */
    for (const shape of ['Slight', 'Round']) {
      await page.getByRole('combobox', { name: 'Body shape' }).selectOption(shape);
      await expect(ready).toBeVisible({ timeout: 60_000 });
      for (const name of names) {
        await motions.selectOption(name);
        const before = await page.locator('canvas').screenshot();
        await expect(async () => expect((await page.locator('canvas').screenshot()).equals(before)).toBe(false)).toPass({ timeout: 15_000 });
      }
    }
    /* oxlint-enable no-await-in-loop */
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}
