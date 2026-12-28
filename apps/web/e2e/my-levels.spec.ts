import { readFile } from 'node:fs/promises';
import { expect, type Page, test } from '@playwright/test';
import { draw, ID, keep, readKept, swallowAhead } from './maker.ts';
import { clears, EMPTY, readStored, store } from './save.ts';

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

const list = (page: Page) => page.locator('.my-levels').getByRole('listitem');
const names = (page: Page) => list(page).getByRole('heading');

test('the card comes with the first clear', async ({ page }) => {
  await store(page, EMPTY);
  await page.goto('/#');
  await expect(page.getByRole('heading', { name: 'Endless' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'My Levels' })).toBeHidden();
  await page.goto('/#my-levels');
  await expect(page.getByText('Clear your first Level on the Map')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Make a Level' })).toBeHidden();

  await store(page, { ...EMPTY, levels: clears('city', 1) });
  await page.goto('/#');
  await page.getByRole('link', { name: 'Open My Levels' }).click();
  await expect(page.getByRole('heading', { name: 'My Levels', level: 1 })).toBeFocused();
  await expect(page.getByText('In the Level maker you choose a World')).toBeVisible();
});

test('Levels are renamed, copied and deleted, and deleting asks first', async ({ page }) => {
  await keep(page, [{}, { id: 'efgh5678', name: 'Rainy day' }]);
  await page.goto('/#my-levels');
  await expect(names(page)).toHaveText(['Busy Street', 'Rainy day']);

  await page.getByRole('button', { name: 'Rename: Busy Street' }).click();
  await page.getByLabel('Private name').fill('For Sam');
  await page.getByLabel('Private name').press('Enter');
  await expect(names(page)).toHaveText(['For Sam', 'Rainy day']);
  await page.getByRole('button', { name: 'Copy: For Sam' }).click();
  await expect(names(page)).toHaveText(['For Sam (copy)', 'For Sam', 'Rainy day']);

  await page.getByRole('button', { name: 'Delete: Rainy day' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete Rainy day?' });
  await dialog.getByRole('button', { name: 'Keep it' }).click();
  await expect(names(page)).toHaveCount(3);
  await page.getByRole('button', { name: 'Delete: Rainy day' }).click();
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Rainy day deleted' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Make a Level' })).toBeFocused();
  await page.reload();
  await expect(names(page)).toHaveText(['For Sam (copy)', 'For Sam']);
  expect((await readKept(page))!.name).toBe('For Sam');
});

test('a clear keeps the best Stars and Score of that Level, and changes nothing else', async ({ page }) => {
  await keep(page, [{}]);
  const before = await readStored(page);
  await page.goto('/#my-levels');
  await expect(list(page)).toContainText('Not cleared yet');
  await page.getByRole('link', { name: 'Play: Busy Street' }).click();
  await swallowAhead(page);
  const dialog = page.getByRole('dialog', { name: 'Level cleared' });
  await expect(dialog).not.toContainText('Coin');
  await dialog.getByRole('button', { name: 'Back to My Levels' }).click();
  await expect(list(page)).toContainText(/Best Score: \d+/);
  await expect(list(page).getByRole('img', { name: '3 of 3 Stars' })).toBeVisible();
  expect(await readStored(page)).toEqual(before);
  await page.reload();
  await expect(list(page)).toContainText(/Best Score: \d+/);
});

test('a Level that isn’t finished says what to do instead of opening', async ({ page }) => {
  await keep(page, [{ level: draw({ targets: [] }), isUnfinished: true }]);
  await page.goto('/#my-levels');
  await expect(list(page)).toContainText('Not finished yet');
  await expect(page.getByRole('link', { name: /^Play/ })).toBeHidden();
  await page.goto(`/#my-levels/${ID}`);
  await expect(page.getByRole('heading', { name: 'This Level isn’t finished' })).toBeVisible({ timeout: 60_000 });
  await page.goto('/#my-levels/nothing1');
  await expect(page.getByRole('heading', { name: 'This Level isn’t on this device' })).toBeVisible();
  await page.getByRole('link', { name: 'Back to My Levels' }).click();
  await expect(names(page)).toHaveCount(1);
});

test('one damaged Level affects no other', async ({ page }) => {
  await keep(page, [{}, { id: 'efgh5678', name: 'Rainy day' }]);
  await page.evaluate((id) => localStorage.setItem(`noshwick.my-level.${id}`, '{"level":'), ID);
  await page.goto('/#my-levels');
  await expect(names(page)).toHaveText(['Rainy day']);
  await expect(page.getByText('One Level can’t be read. Nothing has been deleted')).toBeVisible();
});

test('an exported file has the Levels and their names, and importing brings them back', async ({ page }, info) => {
  await keep(page, [{ name: 'For Sam' }]);
  await page.goto('/#settings');
  const waiting = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export progress' }).click();
  const file = info.outputPath('progress.json');
  await (await waiting).saveAs(file);
  expect(await readFile(file, 'utf8')).toContain('For Sam');

  await page.evaluate((id) => localStorage.removeItem(`noshwick.my-level.${id}`), ID);
  await page.reload();
  await page.getByLabel('Import progress', { exact: true }).and(page.locator('input')).setInputFiles(file);
  const dialog = page.getByRole('dialog', { name: 'Replace your progress?' });
  await expect(dialog.getByRole('row', { name: 'My Levels 0 1' })).toBeVisible();
  await dialog.getByRole('button', { name: 'Replace' }).click();
  await expect(page.getByText('Your progress has been imported.')).toBeVisible();
  await page.goto('/#my-levels');
  await expect(names(page)).toHaveText(['For Sam']);
});

test('a gamepad can use the whole list', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones have no gamepad here');
  await page.addInitScript(() => {
    const pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })) };
    Object.assign(window, { pad });
    navigator.getGamepads = () => [pad as unknown as Gamepad];
  });
  // The game looks at the gamepad once a frame, and a slow computer may take longer than a press to draw one.
  const waitForFrames = () => page.evaluate(async () => { for (let frame = 0; frame < 3; frame += 1) await new Promise(requestAnimationFrame); });
  const press = async (button: number) => {
    for (const isPressed of [true, false]) {
      await page.evaluate(([index, pressed]) => ((window as unknown as { pad: { buttons: { pressed: boolean }[] } }).pad.buttons[index]!.pressed = pressed), [button, isPressed] as const);
      await waitForFrames();
    }
  };
  await keep(page, [{}]);
  await page.goto('/#my-levels');
  await expect(names(page)).toHaveCount(1);
  await page.getByRole('button', { name: 'Open a Level file' }).focus();
  await press(13);
  await expect(page.locator('.my-level :focus')).toHaveCount(1);
  await page.getByRole('button', { name: 'Delete: Busy Street' }).focus();
  await press(0);
  await expect(page.getByRole('dialog')).toBeVisible();
  await press(1);
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.getByRole('link', { name: 'Edit: Busy Street' }).focus();
  await press(0);
  await expect(page.getByTestId('floor')).toBeVisible({ timeout: 60_000 });
  await press(1);
  await expect(names(page)).toHaveCount(1);
});
