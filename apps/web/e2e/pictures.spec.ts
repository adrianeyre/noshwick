import { expect, test } from '@playwright/test';

/** What someone could stop at with the Tab key. */
const USABLE = 'a[href], button, input, select, textarea, summary, [tabindex]';

for (const screen of ['', 'album', 'achievements', 'endless', 'courses']) {
  test(`the pictures of the game on ${screen || 'the Map'} are only pictures`, async ({ page }) => {
    await page.goto(`/#${screen}`);
    const pictures = page.locator('.stage-picture');
    await expect(pictures.first().locator('.ss-stage')).toBeAttached();
    for (const picture of await pictures.all()) {
      // oxlint-disable-next-line no-await-in-loop -- there are only a few
      await expect(picture).toHaveAttribute('aria-hidden', 'true');
    }
    await expect(pictures.locator(USABLE)).toHaveCount(0);
  });
}

test('the player can stop the demonstration on the Map, and see it again', async ({ page }) => {
  await page.goto('/');
  // With the keyboard, because Safari doesn't give the focus to a button that is clicked.
  await page.getByRole('button', { name: 'Stop the demonstration' }).press('Enter');
  const again = page.getByRole('button', { name: 'Show the demonstration again' });
  await expect(again).toBeFocused();
  await again.press('Enter');
  await expect(page.getByRole('button', { name: 'Stop the demonstration' })).toBeFocused();
  await expect(page.locator('.hero-stage .st-cleared[data-on]')).toBeVisible({ timeout: 15_000 });
  await expect(again).toBeVisible();
});

test('without movement, the demonstration is a still picture', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.hero-stage .ss-stage')).toHaveAttribute('data-still', 'true');
  await expect(page.getByRole('button', { name: /demonstration/ })).toHaveCount(0);
});

test('every option for the Avatar that has a shape of its own has a picture', async ({ page }) => {
  test.slow();
  await page.goto('/#avatar');
  const pictures = page.locator('.pictured > img');
  await expect(pictures.first()).toBeVisible();
  expect(await pictures.count()).toBeGreaterThan(40);
  for (const picture of await pictures.all()) {
    /* oxlint-disable no-await-in-loop -- each loads only once it is in sight */
    await picture.scrollIntoViewIfNeeded();
    await expect.poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    /* oxlint-enable no-await-in-loop */
  }
});
