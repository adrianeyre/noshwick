import { expect, test, type Page } from '@playwright/test';
import { SCREENS } from '../src/screens/address.ts';
import { crates, fulfillLevel, packOf } from './level.ts';
import { EMPTY, store } from './save.ts';
import { PLAYED } from './states.ts';

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

/** Where a screen reader is: the words of the element with the focus, or "nowhere" when the page has lost it. */
const readFocus = (page: Page) =>
  page.evaluate(() => {
    const focused = document.activeElement;
    if (!focused || focused === document.body || focused.matches(':disabled')) return 'nowhere';
    return `${focused.tagName.toLowerCase()}: ${focused.getAttribute('aria-label') ?? (focused.textContent.trim() || focused.querySelector('img')?.alt)}`;
  });

const expectFocus = (page: Page, where: string | RegExp) => expect.poll(() => readFocus(page)).toMatch(typeof where === 'string' ? new RegExp(`^${where}$`) : where);

test('every screen has a title of its own', async ({ page }) => {
  const titles = new Set<string>();
  for (const id of SCREENS) {
    // oxlint-disable-next-line no-await-in-loop -- one page can show only one screen at a time
    await page.goto(`/#${id}`);
    // oxlint-disable-next-line no-await-in-loop
    await expect(page).toHaveTitle(id === '' ? /^Noshwick – .*game/ : new RegExp(`^${id === 'courses' ? 'All Courses' : id.replace('-', ' ')} – Noshwick$`, 'i'));
    // oxlint-disable-next-line no-await-in-loop
    titles.add(await page.title());
  }
  expect(titles.size).toBe(SCREENS.length);
  await page.goto('/#farmyard/2');
  await expect(page).toHaveTitle('This Level is locked – Noshwick');
});

test('nothing takes the focus when the page opens, and every screen after that says which it is', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('contentinfo')).toBeVisible();
  expect(await readFocus(page)).toBe('nowhere');
  await page.getByRole('link', { name: 'Achievements' }).click();
  await expectFocus(page, 'h1: Achievements');
  await page.getByRole('link', { name: 'Map', exact: true }).click();
  await expectFocus(page, 'h1: Noshwick');
  await page.evaluate(() => (window.location.hash = 'farmyard/2'));
  await expectFocus(page, 'h1: This Level is locked');
  await page.getByRole('link', { name: 'Back to the Map' }).click();
  await expectFocus(page, 'h1: Noshwick');
});

test('a download, its failure and the Level after it are each announced', async ({ page }) => {
  let isOffline = true;
  await page.route(packOf('examples'), (route) => (isOffline ? route.abort() : fulfillLevel(route, 'first-steps', crates([[20, 20]]))));
  await page.goto('/?unlocked');
  await page.getByRole('link', { name: 'First steps' }).click();
  await expect(page.getByRole('alert')).toContainText('could not be downloaded');
  await expect(page).toHaveTitle('The download stopped – Noshwick');
  isOffline = false;
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('timer')).toBeVisible();
  await expect(page).toHaveTitle('Examples: First steps – Noshwick');
  await expectFocus(page, 'h1: Examples: First steps');
  // What to swallow is read with it, and after a few seconds how to steer is there too.
  await expect(page.locator('h1')).toHaveAccessibleDescription(/Swallow these.*Apple crate.*1.*Drag or tap/);
});

test('buying and using a Cosmetic keeps the focus, and says what happened', async ({ page }) => {
  await store(page, PLAYED);
  await page.goto('/#shop');
  // With keys, because Safari never gives a button the focus when it is clicked.
  await page.getByRole('button', { name: 'Halo' }).press('Enter');
  await page.getByRole('button', { name: 'Buy for 50 Coins' }).press('Enter');
  await page.getByRole('dialog').getByRole('button', { name: 'Buy for 50 Coins' }).press('Enter');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('main').getByRole('status')).toHaveText('Halo is yours, and in use.');
  await expectFocus(page, 'button: Take off');
  await page.getByRole('button', { name: 'Take off' }).press('Enter');
  await expect(page.locator('main').getByRole('status')).toHaveText('Halo is no longer in use.');
  await expectFocus(page, 'button: Use');
  await page.getByRole('button', { name: 'Use', exact: true }).press('Enter');
  await expect(page.locator('main').getByRole('status')).toHaveText('Halo is in use.');
});

test('saving, undoing and buying in the Avatar editor keep the focus', async ({ page }) => {
  await store(page, { ...EMPTY, coins: 500 });
  await page.goto('/#avatar');
  const status = page.locator('main').getByRole('status');
  await page.getByRole('radio', { name: 'Plain suit' }).press('Space');
  await page.getByRole('button', { name: 'Save' }).press('Enter');
  await expect(status).toHaveText('Saved.');
  await expectFocus(page, 'button: Save');
  // Nothing has changed, so it does nothing more, and says so.
  await expect(page.getByRole('button', { name: 'Save' })).toBeDisabled();
  await page.getByRole('radio', { name: /^Wizard/ }).press('Space');
  await page.getByRole('button', { name: 'Undo changes' }).press('Enter');
  await expect(status).toHaveText('Your Avatar is as it was.');
  await expectFocus(page, 'button: Undo changes');
  await page.getByRole('radio', { name: /^Astronaut/ }).press('Space');
  await page.getByRole('button', { name: /^Buy for/ }).press('Enter');
  await page.getByRole('dialog').getByRole('button', { name: /^Buy for/ }).press('Enter');
  await expect(status).toContainText('Astronaut is yours');
  await expectFocus(page, 'button: Save');
});

test('starting again after progress that can’t be read says where that leads', async ({ page }) => {
  await store(page, { version: 2, levels: 'lost' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Start again' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Start again' }).click();
  await expectFocus(page, 'h1: Noshwick');
});

test('what follows a failure is announced, even when the page opened with it', async ({ page }) => {
  await page.route(/\/AlbumScreen-[^/]*\.js/, (route) => route.abort());
  await page.goto('/#album');
  await expect(page.getByRole('alert')).toContainText('Something went wrong');
  await expect(page).toHaveTitle('Something went wrong – Noshwick');
  await page.getByRole('link', { name: 'Back to the Map' }).click();
  await expectFocus(page, 'h1: Noshwick');
});
