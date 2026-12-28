import { readdirSync, readFileSync } from 'node:fs';
import { expect, type Locator, type Page } from '@playwright/test';
import { readLevel } from '../../../packages/levels/src/files.ts';
import { test } from './drawn-small.ts';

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

const problems = (page: Page): Locator => page.getByRole('region', { name: 'Checks' });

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
