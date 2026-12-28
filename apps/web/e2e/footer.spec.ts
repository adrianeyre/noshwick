import { expect, type Page, test } from '@playwright/test';

const footer = (page: Page) => page.getByRole('contentinfo');
const DIALOGS = [
  [/^Version .*\(changelog\)$/, 'Changelog'],
  ['Privacy Policy', 'Privacy Policy'],
  ['Terms and Conditions', 'Terms and Conditions'],
  ['Cookie Policy', 'Cookie Policy'],
  ['Accessibility', 'Accessibility'],
] as const;

test('each item of the footer opens its own dialog, which gives the focus back', async ({ page }) => {
  // The Map draws the Avatar behind them, which is slow without a graphics card.
  test.slow();
  await page.goto('/');
  await expect(footer(page).getByRole('listitem')).toHaveCount(1 + DIALOGS.length);
  /* oxlint-disable no-await-in-loop -- there is only one page */
  for (const [name, title] of DIALOGS) {
    const item = footer(page).getByRole('button', { name });
    await item.press('Enter');
    const dialog = page.getByRole('dialog', { name: title });
    await expect(dialog.getByRole('heading', { name: title, level: 2 })).toBeVisible();
    expect((await dialog.innerText()).length).toBeGreaterThan(200);
    // What it says can be read, whatever colours are around it.
    expect(await dialog.getByRole('listitem').or(dialog.getByRole('paragraph')).first().evaluate((words) => getComputedStyle(words).color)).not.toBe('rgb(255, 255, 255)');
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(item).toBeFocused();

    await item.press('Enter');
    await dialog.getByRole('button', { name: /^Close / }).click();
    await expect(dialog).toHaveCount(0);
  }
  /* oxlint-enable no-await-in-loop */
});

test('the version in the footer is the newest one in the changelog', async ({ page }) => {
  await page.goto('/');
  const version = footer(page).getByRole('button', { name: /^Version/ });
  const [number] = /\d+\.\d+\.\d+/.exec(await version.innerText())!;
  await version.click();
  await expect(page.getByRole('dialog').getByRole('heading', { level: 3 }).first()).toContainText(number);
});

test('the website’s design opens its source in a new tab', async ({ page }) => {
  await page.goto('/');
  const link = footer(page).getByRole('link', { name: 'Website design (source on GitHub, opens in a new tab)' });
  await expect(link).toHaveAttribute('href', 'https://github.com/adrianeyre/noshwick');
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', /noopener/);
});

test('the footer stays in sight, and nothing with the focus is ever behind it', async ({ page, browserName }, { project }) => {
  test.skip(browserName === 'webkit', `Safari doesn’t give links the focus with Tab (${project.name})`);
  await page.goto('/#shop');
  await expect(footer(page)).toBeInViewport({ ratio: 0.95 });
  await expect(page.getByRole('heading', { name: 'Outfits' })).toBeAttached();
  await page.getByRole('main').focus();
  /* oxlint-disable no-await-in-loop -- there is only one page */
  for (let count = 0; count < 40; count += 1) {
    await page.keyboard.press('Tab');
    const place = await page.evaluate(() => {
      const element = document.activeElement!;
      const line = document.querySelector('.site-footer')!;
      return line.contains(element) || element === document.body ? null : { name: element.textContent, bottom: element.getBoundingClientRect().bottom, line: line.getBoundingClientRect().top };
    });
    if (!place) break;
    expect(place.bottom, place.name).toBeLessThanOrEqual(place.line);
  }
  /* oxlint-enable no-await-in-loop */
});

test('on a very small window the footer waits at the end of the page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 256 });
  await page.goto('/');
  await expect(footer(page)).toBeAttached();
  await expect(footer(page)).not.toBeInViewport();
  await footer(page).scrollIntoViewIfNeeded();
  await expect(footer(page).getByRole('button', { name: 'Accessibility' })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test('a link at the top skips to the main content', async ({ page }) => {
  await page.goto('/#shop');
  const skip = page.getByRole('link', { name: 'Skip to the main content' });
  await skip.focus();
  await expect(skip).toBeInViewport();
  await skip.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page).toHaveURL(/#shop$/);
});
