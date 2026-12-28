import { readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import manifest from '../package.json' with { type: 'json' };
import { test } from './drawn-small.ts';

const footer = (page: Page) => page.getByRole('contentinfo');
/** Without spaces, and without what only screen readers say about links. */
const joined = (text: string) => text.replaceAll(', opens in a new tab', '').replaceAll(/\s/g, '');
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
  // Each release changes the version in package.json (release/files.ts), and the footer must follow it.
  await expect(footer(page).getByRole('button', { name: /^Version / })).toContainText(`Version ${manifest.version}`);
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

test('the version opens everything that CHANGELOG.md says', async ({ page }) => {
  test.slow();
  await page.goto('/');
  await footer(page).getByRole('button', { name: /^Version / }).click();
  const dialog = page.getByRole('dialog', { name: 'Changelog' });
  await expect(dialog.getByRole('heading', { level: 3 }).first()).toContainText(manifest.version);

  // Without the marks of Markdown, the addresses of links and the file's own title, every word must be there in the same order.
  const words = readFileSync(new URL('../../../CHANGELOG.md', import.meta.url), 'utf8')
    .replace(/^# Changelog$/m, '')
    .replaceAll(/\]\([^)]*\)/g, '')
    .replaceAll(/^\s*(?:#+|[*-]) /gm, '')
    .replaceAll(/\*\*|[[`]/g, '');
  const shown = (await dialog.locator('section').allTextContents()).join('');
  expect(joined(shown)).toBe(joined(words));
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
