import { expect, type Page } from '@playwright/test';
import { SCREENS } from '../src/screens/address.ts';
import { test } from './drawn-small.ts';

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
