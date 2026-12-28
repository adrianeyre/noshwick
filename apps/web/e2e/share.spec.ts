import { readFileSync } from 'node:fs';
import { expect, type Page, test } from '@playwright/test';
import { markOf } from '../src/my-levels/entry.ts';
import { packLevel } from '../src/my-levels/link.ts';
import { draw, keep, readKept, swallowAhead } from './maker.ts';
import { readStored } from './save.ts';

const LOW = () => localStorage.setItem('noshwick.quality', 'low');

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.addInitScript(LOW);
});

/** Notes what is given to the clipboard or the share sheet, which tests can't see. */
const listenToSharing = (page: Page, hasSheet: boolean) =>
  page.addInitScript((sheet) => {
    const given: unknown[] = [];
    Object.assign(window, { given });
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (words: string) => void given.push(words) } });
    Object.defineProperty(navigator, 'share', { configurable: true, value: sheet ? async (data: unknown) => void given.push(data) : undefined });
  }, hasSheet);
const readGiven = (page: Page) => page.evaluate(() => (window as unknown as { given: unknown[] }).given);
const countKept = (page: Page) => page.evaluate(() => Object.keys(localStorage).filter((key) => key.startsWith('noshwick.my-level.')).length);

test('a Level can be shared once it is cleared, and opens in another browser that has never seen the game', async ({ page, browser, baseURL }) => {
  await listenToSharing(page, false);
  await keep(page, [{ name: 'Secret name' }]);
  await page.goto('/#my-levels');
  await page.getByRole('button', { name: 'Share: Secret name' }).click();
  const dialog = page.getByRole('dialog', { name: 'Share this Level' });
  await expect(dialog).toContainText('Clear the Level first');
  await expect(dialog.getByRole('button', { name: 'Copy link' })).toHaveCount(0);

  await dialog.getByRole('link', { name: 'Play it now' }).click();
  await swallowAhead(page);
  await page.getByRole('dialog', { name: 'Level cleared' }).getByRole('button', { name: 'Back to My Levels' }).click();
  await page.getByRole('button', { name: 'Share: Secret name' }).click();
  await dialog.getByLabel('First word').selectOption('Sleepy');
  await dialog.getByLabel('Second word').selectOption('Parade');
  await dialog.getByRole('button', { name: 'Copy link' }).click();
  await expect(dialog).toContainText('The link is copied');
  const [link] = (await readGiven(page)) as [string];
  expect(new URL(link).search).toBe('');
  expect(new URL(link).hash).toMatch(/^#shared\/[\w-]+$/);

  const saving = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Save as file' }).click();
  const file = await saving;
  expect(file.suggestedFilename()).toBe('noshwick-level-sleepy-parade.json');
  const path = await file.path();
  expect(readFileSync(path, 'utf8')).not.toContain('Secret');

  const context = await browser.newContext({ ...(baseURL && { baseURL }), serviceWorkers: 'block' });
  const other = await context.newPage();
  await other.addInitScript(LOW);
  const asked: string[] = [];
  other.on('request', (request) => asked.push(request.url()));
  await other.goto(link);
  const preview = other.getByRole('heading', { name: 'A Level for you: Sleepy Parade' });
  await expect(preview).toBeVisible({ timeout: 60_000 });
  await expect(other.getByRole('main')).toContainText('may be very hard, or impossible to clear');
  // Nothing has started or been kept, and the Level went nowhere.
  await expect(other.getByRole('timer')).toHaveCount(0);
  expect(await countKept(other)).toBe(0);
  expect(asked.filter((url) => url.includes(new URL(link).hash.slice(8, 40)))).toEqual([]);
  const before = await readStored(other);

  await other.getByRole('button', { name: 'Play', exact: true }).click();
  await swallowAhead(other);
  await other.getByRole('dialog', { name: 'Level cleared' }).getByRole('button', { name: 'Back to the preview' }).click();
  expect(await countKept(other)).toBe(0);
  await other.getByRole('button', { name: 'Keep in My Levels' }).click();
  await expect(other.getByText('This Level is in My Levels.')).toBeVisible();
  expect(await countKept(other)).toBe(1);
  expect(await readStored(other)).toEqual(before);

  // It can be changed, but not shared before whoever has it now has cleared it.
  await other.getByRole('link', { name: 'Open My Levels' }).click();
  await expect(other.getByRole('link', { name: 'Edit: Sleepy Parade' })).toBeVisible();
  await other.getByRole('button', { name: 'Share: Sleepy Parade' }).click();
  await expect(other.getByRole('dialog')).toContainText('Clear the Level first');
  await other.getByRole('dialog').getByRole('button', { name: 'Close' }).click();

  // The file shows the same preview.
  const choosing = other.waitForEvent('filechooser');
  await other.getByRole('button', { name: 'Open a Level file' }).click();
  await (await choosing).setFiles(path);
  await expect(preview).toBeVisible();
  await context.close();
});

test('the share sheet of the device opens where there is one', async ({ page }) => {
  await listenToSharing(page, true);
  await keep(page, [{ proven: markOf(draw()) }]);
  await page.goto('/#my-levels');
  await page.getByRole('button', { name: /^Share/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Share', exact: true }).click();
  expect(await readGiven(page)).toEqual([{ title: 'Busy Street', text: 'Play my Noshwick Level: Busy Street', url: expect.stringContaining('/#shared/') }]);
});

test('a file that isn’t a Level says so, and opens nothing', async ({ page }) => {
  await keep(page, [{}]);
  await page.goto('/#my-levels');
  const choosing = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Open a Level file' }).click();
  await (await choosing).setFiles({ name: 'other.json', mimeType: 'application/json', buffer: Buffer.from('{"game":"chess"}') });
  await expect(page.getByRole('status').filter({ hasText: 'This Level can’t be opened' })).toBeVisible();
  expect(page.url()).toContain('#my-levels');
  expect((await readKept(page))!.level).toEqual(draw());
});

const good = packLevel(draw());
for (const [name, code, title] of [
  ['is broken', `${good.slice(0, 20)}${good[20] === 'x' ? 'y' : 'x'}${good.slice(21)}`, 'This Level can’t be opened'],
  ['is cut short', good.slice(0, -5), 'This Level can’t be opened'],
  ['is too long', good.padEnd(5000, 'A'), 'This Level is too large'],
  ['is from a later version', `_w${good.slice(2)}`, 'This Level needs a newer Noshwick'],
  ['has a Level that can’t be played', packLevel(draw({ targets: [] })), 'This Level can’t be played'],
] as const) {
  test(`a link that ${name} says so`, async ({ page }) => {
    await page.goto(`/#shared/${code}`);
    await expect(page.getByRole('heading', { name: title })).toBeVisible({ timeout: 60_000 });
    await expect(page.getByRole('button', { name: 'Play' })).toHaveCount(0);
    expect(await countKept(page)).toBe(0);
  });
}
