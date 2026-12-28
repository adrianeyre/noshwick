import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { readLevel } from '../../../packages/levels/src/files.ts';

const LEVELS = fileURLToPath(new URL('../../../packages/levels/', import.meta.url));

/** Opens the editor on an empty Level, looking straight down so that a distance on the screen is one on the ground. */
async function openEditor(page: Page): Promise<void> {
  await page.goto('/editor.html');
  await page.getByLabel('From above').check();
}

/** A point on the ground, in CSS pixels from the middle of the view, which starts at the middle of the Level. */
async function at(page: Page, x: number, y: number): Promise<[x: number, y: number]> {
  const box = (await page.getByTestId('stage').boundingBox())!;
  return [box.x + box.width / 2 + x, box.y + box.height / 2 + y];
}

async function place(page: Page, kind: string, spots: readonly (readonly [x: number, y: number])[]): Promise<void> {
  await page.getByRole('button', { name: kind, exact: true }).click();
  for (const [x, y] of spots) {
    // One click after another, as a person places them.
    // oxlint-disable-next-line no-await-in-loop
    await page.mouse.click(...(await at(page, x, y)));
  }
  await page.keyboard.press('Escape');
}

async function dragBetween(page: Page, from: readonly [x: number, y: number], to: readonly [x: number, y: number]): Promise<void> {
  await page.mouse.move(...(await at(page, ...from)));
  await page.mouse.down();
  await page.mouse.move(...(await at(page, ...to)), { steps: 5 });
  await page.mouse.up();
}

/** The settings of whatever is selected. */
const selection = (page: Page): Locator => page.getByRole('region', { name: /selected/i });
const problems = (page: Page): Locator => page.getByRole('region', { name: 'Checks' });
const bot = (page: Page): Locator => page.getByRole('region', { name: 'Bot' });

/** One of the Level's sections, such as its Mechanics. */
const section = (page: Page, name: string): Locator => page.locator('details.section').filter({ has: page.locator('summary').getByText(name, { exact: true }) });

/** Does something that downloads a file, and returns the file. */
async function download(page: Page, act: () => Promise<void>, timeout = 60_000): Promise<{ name: string; path: string; level: any }> {
  const waiting = page.waitForEvent('download', { timeout });
  await act();
  const file = await waiting;
  const path = test.info().outputPath(file.suggestedFilename());
  await file.saveAs(path);
  return { name: file.suggestedFilename(), path, level: JSON.parse(readFileSync(path, 'utf8')) };
}

test('places, moves, turns, copies and deletes, and undoes and redoes each', async ({ page }) => {
  await openEditor(page);
  const [undo, redo] = [page.getByRole('button', { name: 'Undo' }), page.getByRole('button', { name: 'Redo' })];
  const x = selection(page).getByLabel('X', { exact: true });
  const z = selection(page).getByLabel('Z', { exact: true });
  const turn = selection(page).getByLabel('Turn', { exact: true });

  await place(page, 'Hay bale', [[0, 0]]);
  await expect(x).toHaveValue('0');
  await expect(z).toHaveValue('0');

  await dragBetween(page, [0, 0], [120, 0]);
  await expect(x).not.toHaveValue('0');
  await expect(z).toHaveValue('0');
  const moved = await x.inputValue();
  expect(Number(moved)).toBeGreaterThan(2);
  // The grid is half a metre.
  expect(Number(moved) % 0.5).toBe(0);
  await undo.click();
  await expect(x).toHaveValue('0');
  await redo.click();
  await expect(x).toHaveValue(moved);

  await page.getByRole('button', { name: 'Turn left' }).click();
  await expect(turn).toHaveValue('15');
  await undo.click();
  await expect(turn).toHaveValue('');

  await page.getByRole('button', { name: 'Duplicate' }).click();
  await expect(x).toHaveValue(String(Number(moved) + 1));
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(selection(page)).toBeHidden();
  await page.keyboard.press('Control+z');
  await expect(x).toHaveValue(String(Number(moved) + 1));
  await page.keyboard.press('Control+z');
  await page.keyboard.press('Control+z');
  await page.keyboard.press('Control+z');
  await expect(undo).toBeDisabled();
});

test('changes several objects together', async ({ page }) => {
  await openEditor(page);
  await place(page, 'Apple crate', [[-100, 0], [100, 0]]);
  await place(page, 'Pumpkin', [[0, 150]]);

  // A rectangle around the two crates, and then the pumpkin as well.
  await dragBetween(page, [-150, -50], [150, 50]);
  await expect(selection(page).getByRole('heading')).toHaveText('2 selected');
  await page.keyboard.down('Shift');
  await page.mouse.click(...(await at(page, 0, 150)));
  await page.keyboard.up('Shift');
  await expect(selection(page).getByRole('heading')).toHaveText('3 selected');

  await selection(page).getByLabel('Raised').fill('2');
  await page.getByTestId('stage').focus();
  await page.keyboard.press('ArrowRight');
  const { level } = await download(page, () => page.getByRole('button', { name: 'Save as it is' }).click());
  const [left, right, pumpkin] = level.layout.placements;
  expect(level.layout.placements.map(({ raised }: { raised: number }) => raised)).toEqual([2, 2, 2]);
  expect(left.x + right.x).toBe(1);
  expect(pumpkin.x).toBe(0.5);

  await page.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(selection(page).getByRole('heading')).toHaveText('3 selected');
});

test('opens a Level file, and saves it unchanged', async ({ page }) => {
  await openEditor(page);
  await page.getByTestId('file-picker').setInputFiles(`${LEVELS}worlds/city/5.json`);
  await expect(page.getByLabel('File name')).toHaveValue('5');
  await expect(problems(page).getByRole('status')).toHaveText('No mistakes');

  const { name, path } = await download(page, () => page.getByRole('button', { name: 'Save as it is' }).click());

  expect(name).toBe('5.json');
  expect(readLevel(path).file).toEqual(readLevel(`${LEVELS}worlds/city/5.json`).file);
});

test('says why a file cannot be opened, and keeps the Level that was open', async ({ page }) => {
  await openEditor(page);
  await place(page, 'Pumpkin', [[0, 0]]);

  await page.getByTestId('file-picker').setInputFiles({ name: 'odd.json', mimeType: 'application/json', buffer: Buffer.from('{ "version": 9 }') });

  await expect(page.getByRole('alert')).toContainText('version: must be 1');
  await expect(selection(page)).toBeVisible();
});

test('makes a valid Level from nothing, without touching JSON', async ({ page }) => {
  test.slow();
  await openEditor(page);
  const status = problems(page).getByRole('status');
  await expect(status).toHaveText('1 mistake');
  await page.getByLabel('File name').fill('my-first');

  // Something to grow with, and something to swallow.
  await place(page, 'Apple crate', [[-100, -60], [-60, -100], [60, -100], [100, -60], [-100, 60], [100, 60]]);
  await place(page, 'Hay bale', [[-160, 0], [160, 0]]);

  await section(page, 'Level').getByLabel('Time limit').fill('60');
  await section(page, 'Targets').getByRole('button', { name: 'Add to Targets' }).click();
  await section(page, 'Targets').getByRole('combobox').selectOption('Hay bale');
  await expect(section(page, 'Targets').locator('.mistake')).toContainText('too large for the hole at Tier 1');

  // The mass for a Tier is shown while it is changed, and too much is a mistake beside it.
  const tiers = section(page, 'Tiers');
  await tiers.getByRole('button', { name: 'Add a Tier' }).click();
  await expect(section(page, 'Targets').locator('.mistake')).toBeHidden();
  const mass = tiers.getByLabel('Mass to leave Tier 1');
  await mass.fill('500');
  await expect(tiers.getByTestId('tier-1')).toContainText('Needs 500.0 in all');
  await expect(tiers.getByTestId('tier-1')).toContainText("Tier 2 can't be reached");
  await mass.fill('2.5');
  await expect(tiers.getByTestId('tier-1')).toContainText(/Needs 2\.5 in all · \d+\.\d available/);
  await expect(status).toHaveText('No mistakes');

  // A Mechanic's settings come from its definition, and a mistake is shown beside the one that causes it.
  const mechanics = section(page, 'Mechanics');
  await mechanics.locator('summary').click();
  await mechanics.getByRole('combobox', { name: 'Add to Mechanics' }).selectOption('Wind');
  await mechanics.getByRole('button', { name: 'Add' }).click();
  const strength = mechanics.getByLabel('Strength');
  await strength.fill('50');
  await expect(strength).toHaveAttribute('aria-invalid', 'true');
  await expect(mechanics.locator('.setting', { has: page.getByLabel('Strength') }).locator('.mistake')).toBeVisible();
  await strength.fill('');
  await expect(mechanics.getByText('Must be filled in')).toBeVisible();
  await strength.fill('1');

  const powerUps = section(page, 'Power-ups');
  await powerUps.locator('summary').click();
  await powerUps.getByRole('combobox', { name: 'Add to Power-ups' }).selectOption('Freeze');
  await powerUps.getByRole('button', { name: 'Add' }).click();
  await expect(status).toHaveText('No mistakes');

  const { path, level } = await download(page, () => page.getByRole('button', { name: 'Save as it is' }).click());
  expect(() => readLevel(path)).not.toThrow();
  expect(level).toMatchObject({ timeLimit: 60, targets: ['hay bale'], tierMass: [2.5], powerUps: [{ type: 'freeze', x: 0, z: 0 }] });
  expect(level.mechanics).toEqual([{ type: 'wind', direction: 0, strength: 1, gust: 2, calm: 4 }]);
});

test('sets obstacles and Special Rules, and says when a wall is in the way', async ({ page }) => {
  await openEditor(page);
  await place(page, 'Pumpkin', [[100, 0]]);
  await section(page, 'Targets').getByRole('button', { name: 'Add to Targets' }).click();
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeEnabled();

  for (const [name, choice] of [['Obstacles', 'Gate'], ['Special Rules', 'Weight']] as const) {
    const rules = section(page, name);
    // oxlint-disable-next-line no-await-in-loop
    await rules.locator('summary').click();
    // oxlint-disable-next-line no-await-in-loop
    await rules.getByRole('combobox', { name: `Add to ${name}` }).selectOption(choice);
    // oxlint-disable-next-line no-await-in-loop
    await rules.getByRole('button', { name: 'Add' }).click();
  }
  await expect(page.getByText('stands where the hole starts').first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Export' })).toBeDisabled();

  const { level } = await download(page, () => page.getByRole('button', { name: 'Save as it is' }).click());
  expect(level.obstacles).toEqual([{ type: 'gate', x: 0, z: 0, length: 6, key: 'pumpkin' }]);
  expect(level.specialRules).toEqual([{ type: 'weight', limit: 3 }]);

  await section(page, 'Obstacles').getByLabel('Z', { exact: true }).fill('-8');
  await expect(page.getByText('stands where the hole starts')).toHaveCount(0);
});

test('a mistake in the list leads to its object and setting', async ({ page }) => {
  await openEditor(page);
  await place(page, 'Pumpkin', [[0, 0], [100, 0]]);
  await selection(page).getByLabel('X', { exact: true }).fill('40');
  await page.keyboard.press('Tab');
  await page.getByTestId('stage').focus();
  await page.keyboard.press('Escape');
  await expect(selection(page)).toBeHidden();

  await problems(page).getByRole('button', { name: /Placements › 2 › X/ }).click();

  const x = selection(page).getByLabel('X', { exact: true });
  await expect(x).toBeFocused();
  await expect(x).toHaveValue('40');
  await expect(selection(page).locator('.mistake')).toContainText('within reach of the hole');
});

test('edits, plays, runs the Bot, watches it and exports', async ({ page }) => {
  test.slow();
  await openEditor(page);
  await page.getByLabel('Open a Level…').selectOption('examples/first-steps');
  await page.getByTestId('stage').focus();
  await place(page, 'Pumpkin', [[60, 60]]);
  await section(page, 'Level').getByLabel('Time limit').fill('75');
  const x = selection(page).getByLabel('X', { exact: true });
  const placed = await x.inputValue();

  // Plays the change, although it was never saved, and comes back to the same place.
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByRole('timer')).toHaveText('75', { timeout: 30_000 });
  await page.keyboard.down('ArrowRight');
  await expect(page.getByRole('timer')).not.toHaveText('75', { timeout: 30_000 });
  await page.keyboard.up('ArrowRight');
  await page.getByRole('button', { name: 'Back to editing' }).click();
  await expect(page.getByRole('timer')).toBeHidden();
  await expect(x).toHaveValue(placed);
  await expect(section(page, 'Level').getByLabel('Time limit')).toHaveValue('75');
  await expect(page.getByLabel('From above')).toBeChecked();

  await bot(page).getByRole('button', { name: 'Run the Bot' }).click();
  await expect(bot(page).getByRole('status')).toHaveText(/^Passed: [45] of 5 runs count$/, { timeout: 90_000 });
  const rows = bot(page).locator('tbody tr');
  await expect(rows).toHaveCount(5);
  await expect(rows.first()).toContainText(/1\s*Cleared\s*[\d.]+ s\s*[123]/);

  await bot(page).getByRole('button', { name: 'Watch seed 2' }).click();
  await expect(page.getByText('Watching the Bot with seed 2').last()).toBeVisible();
  // It plays without anyone steering.
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole('timer')).not.toHaveText('75', { timeout: 30_000 });
  await page.getByRole('button', { name: 'Back to editing' }).click();

  await page.getByLabel('File name').fill('second-steps');
  const { name, path } = await download(page, () => page.getByRole('button', { name: 'Export' }).click());
  expect(name).toBe('second-steps.json');
  await expect(page.getByRole('alert')).toContainText('packages/levels/examples/second-steps.json');
  // The function that CI puts every Level file through.
  expect(() => readLevel(path)).not.toThrow();
  expect(readLevel(path).file.timeLimit).toBe(75);
});

test('does not export a Level that the Bot cannot clear', async ({ page }) => {
  test.slow();
  await openEditor(page);
  await page.getByLabel('Open a Level…').selectOption('examples/first-steps');
  await section(page, 'Level').getByLabel('Time limit').fill('3');
  let downloads = 0;
  page.on('download', () => (downloads += 1));

  await page.getByRole('button', { name: 'Export' }).click();

  await expect(page.getByRole('alert')).toContainText('Not exported', { timeout: 60_000 });
  await expect(bot(page).getByRole('status')).toHaveText('Failed: 0 of 5 runs count, and 4 are needed');
  expect(downloads).toBe(0);
});

/** The files of a build, and the text of all its pages, scripts and styles. */
function readBuild(folder: string): { files: string[]; code: string } {
  const root = new URL(`../${folder}/`, import.meta.url);
  const files = readdirSync(root, { encoding: 'utf8', recursive: true });
  return { files, code: files.filter((file) => /\.(js|css|html)$/.test(file)).map((file) => readFileSync(new URL(file, root), 'utf8')).join('\n') };
}

test('the editor is not in the version that players download', () => {
  const [game, editor] = [readBuild('dist'), readBuild('dist-editor')];

  expect(game.files).toContain('index.html');
  expect(game.files.filter((file) => /editor|bot-worker/i.test(file))).toEqual([]);
  // The editor's own title, style and forms, which its build does have.
  for (const mark of ['Level editor', '.stage-area', 'is not part of the Level format']) {
    expect(editor.code).toContain(mark);
    expect(game.code).not.toContain(mark);
  }
});
