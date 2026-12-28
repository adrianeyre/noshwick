import { expect, type Page } from '@playwright/test';
import { crates, openLevel, swallowNearest } from './level.ts';
import { test } from './drawn-small.ts';

const scene = (page: Page) => page.getByTestId('scene');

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
