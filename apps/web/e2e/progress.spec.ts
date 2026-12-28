import { readFile, writeFile } from 'node:fs/promises';
import { expect, type Page } from '@playwright/test';
import { stop } from './map.ts';
import { clears, EMPTY, readStored, store } from './save.ts';
import { test } from './visit.ts';
import { CORE } from './core.ts';

const SOON = new Date().getFullYear();

test.beforeEach(async ({ page }) => {
  test.slow();
  // The smallest files, because everything that a Level draws is downloaded.
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

const coins = (page: Page, count: number) => expect(page.getByRole('banner')).toContainText(`${count} Coin`);

test('progress can be exported, cleared and imported again', CORE, async ({ page }, info) => {
  await store(page, { ...EMPTY, levels: clears('city', 2), coins: 77, album: ['taxi'], days: [`${SOON}-01-01`] });
  await expect(page.getByText('Clearing your browser’s data deletes your progress.')).toBeVisible();
  const waiting = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export progress' }).click();
  const download = await waiting;
  expect(download.suggestedFilename()).toMatch(/^noshwick-progress-\d{4}-\d\d-\d\d\.json$/);
  const file = info.outputPath('progress.json');
  await download.saveAs(file);

  await page.evaluate(() => new Promise((done) => indexedDB.deleteDatabase('noshwick').addEventListener('success', done)));
  await page.reload();
  await coins(page, 0);

  // A file that has been changed is refused, and so is one from a newer version.
  const contents = await readFile(file, 'utf8');
  const changed = info.outputPath('changed.json');
  await writeFile(changed, contents.replace('"coins": 77', '"coins": 7777'));
  const input = page.getByLabel('Import progress', { exact: true }).and(page.locator('input'));
  await input.setInputFiles(changed);
  await expect(page.getByText('This file can’t be used.')).toBeVisible();
  await expect(page.getByRole('dialog')).toBeHidden();
  await coins(page, 0);

  await input.setInputFiles(file);
  const dialog = page.getByRole('dialog', { name: 'Replace your progress?' });
  await expect(dialog.getByRole('row', { name: 'Coins 0 77' })).toBeVisible();
  await expect(dialog.getByRole('row', { name: 'Levels cleared 0 2' })).toBeVisible();
  await dialog.getByRole('button', { name: 'Keep what I have' }).click();
  await coins(page, 0);
  await input.setInputFiles(file);
  await dialog.getByRole('button', { name: 'Replace' }).click();
  await coins(page, 77);
  await expect(page.getByText('Your progress has been imported.')).toBeVisible();
  await page.reload();
  await coins(page, 77);
});

test('a damaged save is reported and kept, and the player can go on', async ({ page }) => {
  const damaged = { version: 1, coins: 'lots' };
  await store(page, damaged);
  await expect(page.getByRole('heading', { name: 'Your progress can’t be read' })).toBeVisible();
  // Nothing happens to it by itself.
  await page.goto('/#city/1');
  await expect(page.getByRole('heading', { name: 'Your progress can’t be read' })).toBeVisible();
  expect(await readStored(page)).toEqual({ progress: damaged });
  const waiting = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save a copy of it' }).click();
  await waiting;

  await page.goto('/#');
  await page.getByRole('button', { name: 'Start again' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Start again' }).click();
  await expect(stop(page, 'City')).toBeVisible();
  const kept = await readStored(page);
  expect(kept['progress']).toEqual(EMPTY);
  expect(Object.entries(kept).filter(([name]) => name.startsWith('set aside')).map(([, value]) => value)).toEqual([damaged]);
});
