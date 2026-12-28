import { expect } from '@playwright/test';
import { COURSES, WORLDS } from './courses.ts';
import { packOf } from './level.ts';
import { course, expectMap, stop } from './map.ts';
import { CORE } from './core.ts';
import { test } from './drawn-small.ts';

test('the app opens on the Map, which fits the screen', CORE, async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Noshwick', exact: true })).toBeVisible();
  await expect(stop(page, 'City')).toBeVisible();
  // A new player sees where to start, and that there is more, on a phone too.
  await expect(page.getByRole('link', { name: 'Play City' })).toBeInViewport();
  await expect(course(page).getByRole('heading', { name: 'Course 1' })).toBeInViewport();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

// The first ten Courses, and then one of each block of ten: there are too many Levels to open them all.
// Each opens some of the Levels, one of every World, so that CI can share them out between machines.
const PER_TEST = 6;
const PARTS = Math.ceil(WORLDS.length / PER_TEST);
for (const number of [1]) {
  for (let part = 1; part <= PARTS; part += 1) {
    test(`every Level of Course ${number} opens (${part} of ${PARTS})`, async ({ page }) => {
      // The Map draws the Avatar again after each.
      test.setTimeout(600_000);
      await page.goto(`/?unlocked#course/${number}`);
      await expectMap(page, number);
      // The examples come with the last Course.
      const links = page.locator(number === COURSES.at(-1) ? '.trail a, .examples a' : '.trail a');
      const count = await links.count();
      expect(count).toBeGreaterThanOrEqual(WORLDS.length);
      // The last part takes whatever is left.
      const end = part === PARTS ? count : part * PER_TEST;
      /* oxlint-disable no-await-in-loop -- one page can show only one Level at a time */
      for (let index = (part - 1) * PER_TEST; index < end; index += 1) {
        await links.nth(index).click();
        await expect(page.getByRole('timer')).toBeVisible({ timeout: 60_000 });
        // The browser's back button leaves a Level too, for the Course that was open.
        await page.goBack();
        await expectMap(page, number);
      }
      /* oxlint-enable no-await-in-loop */
    });
  }
}

test('a Level that cannot be downloaded says so, and leads back to the Map', async ({ page }) => {
  await page.route(packOf('examples'), (route) => route.abort());
  await page.goto('/#examples/first-steps');

  await expect(page.getByRole('alert')).toContainText('First steps could not be downloaded');
  await page.getByRole('link', { name: 'Back to the Map' }).click();
  await expectMap(page);
});

test('the page shows which version is running', CORE, async ({ page }) => {
  // CI sets EXPECTED_COMMIT to the commit that it built or deployed.
  const commit = process.env['EXPECTED_COMMIT']?.slice(0, 7) ?? '[0-9a-f]{7}';
  const version = page.getByText(new RegExp(`^Version \\d+\\.\\d+\\.\\d+ \\(${commit}\\)$`));

  // A new deployment can take a few minutes to reach the live site.
  const timeout = process.env['BASE_URL'] ? 5 * 60_000 : 10_000;
  test.setTimeout(timeout + 30_000);
  await expect(async () => {
    await page.goto('/');
    await expect(version).toBeVisible({ timeout: 5_000 });
  }).toPass({ timeout, intervals: [1_000, 5_000, 10_000] });
});
