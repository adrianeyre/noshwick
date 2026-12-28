import { expect } from '@playwright/test';
import { crates, dragMouse, holdUntil, openLevel, swallowNearest } from './level.ts';
import { expectMap } from './map.ts';
import { CORE } from './core.ts';
import { test } from './drawn-small.ts';

const NEAR = [0, -2.5] as const;
const FAR = [20, 20] as const;

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

test('clearing a Level shows Stars, time left and Score, and it can be played again', CORE, async ({ page }) => {
  await openLevel(page, crates([NEAR]));
  await expect(page.getByRole('list', { name: 'Targets left' })).toContainText('Apple crate1');

  await swallowNearest(page);

  const dialog = page.getByRole('dialog', { name: 'Level cleared' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('img', { name: '3 of 3 Stars' })).toBeVisible();
  await expect(dialog).toContainText(/Time left\d\d s/);
  await expect(dialog).toContainText('Score133');

  // Escape can't leave the player with a finished Level and no way on.
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Play again' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('timer')).toHaveText('60');
  await expect(page.getByRole('list', { name: 'Targets left' })).toContainText('Apple crate1');
});

test('failing a Level shows which Targets remain, and leads back to the Map', async ({ page }) => {
  test.slow();
  // The first falls in at once, because the hole opens beneath it.
  await openLevel(page, crates([[0, 0], FAR, [-20, 20]], { timeLimit: 3 }));

  await expect(page.getByRole('list', { name: 'Targets left' })).toContainText('Apple crate2');
  await dragMouse(page, 40, 0);

  const dialog = page.getByRole('dialog', { name: 'Time’s up' });
  await expect(dialog).toBeVisible({ timeout: 120_000 });
  await expect(dialog.getByRole('list', { name: 'Still to swallow' })).toContainText('Apple crate2');
  await dialog.getByRole('link', { name: 'Back to the Map' }).click();
  await expectMap(page);
});

test('the player can pause, resume and leave with the keyboard', async ({ page }) => {
  await openLevel(page, crates([FAR]));
  await holdUntil(page, 'ArrowLeft', ({ x }) => x < -1);
  const dialog = page.getByRole('dialog', { name: 'Paused' });

  await page.keyboard.press('Escape');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.keyboard.press('p');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(dialog).toBeHidden();
  await page.keyboard.press('p');
  await dialog.getByRole('link', { name: 'Leave Level' }).focus();
  await page.keyboard.press('Enter');

  await expectMap(page);
});
