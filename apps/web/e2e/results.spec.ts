import { expect, test } from '@playwright/test';
import { crates, dragMouse, holdUntil, openLevel, swallowNearest, swapLevel } from './level.ts';
import { expectMap } from './map.ts';

const NEAR = [0, -2.5] as const;
const FAR = [20, 20] as const;

test('clearing a Level shows Stars, time left and Score, and it can be played again', async ({ page }) => {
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

test('playing again takes under a second on a slow phone', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium can slow down its processor');
  // Far more objects than a Level should need, in rows around the edge.
  const places = Array.from({ length: 200 }, (_, index) => [(index % 20) * 2.5 - 24, 6 + Math.floor(index / 20) * 2] as const);
  await openLevel(page, crates(places, { timeLimit: 1 }));
  await dragMouse(page, 10, 0);
  await expect(page.getByRole('dialog')).toBeVisible();
  const client = await page.context().newCDPSession(page);
  await client.send('Emulation.setCPUThrottlingRate', { rate: 6 });

  const milliseconds = await page.evaluate(async () => {
    const button = document.querySelector<HTMLButtonElement>('dialog button')!;
    const start = performance.now();
    button.click();
    // The Level is ready once the browser has drawn it twice without the dialog.
    while (document.querySelector('dialog')) await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    return performance.now() - start;
  });

  test.info().annotations.push({ type: 'time to play again', description: `${Math.round(milliseconds)} ms` });
  expect(milliseconds).toBeLessThan(1_000);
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

test('a Combo is shown and heard, unless sound is off', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Other browsers may have no sound device to test with');
  await page.addInitScript(() => {
    const heard: number[] = [];
    Object.assign(window, { heard });
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function play(this: AudioBufferSourceNode, ...times) {
      // Only the music goes round.
      if (!this.loop) heard.push(this.playbackRate.value);
      start.apply(this, times);
    };
  });
  const readHeard = () => page.evaluate(() => (window as unknown as { heard: number[] }).heard);
  // The hole opens beneath two crates, one on top of the other, so they fall in one after the other.
  const level = crates([[0, 0], [0, 0], FAR]);
  Object.assign(level.layout.placements[1]!, { raised: 1.1 });
  await swapLevel(page, 'examples/first-steps', level);
  await page.goto('/?details&unlocked');

  await page.getByRole('link', { name: 'First steps' }).click();
  await expect(page.getByTestId('combo')).toHaveText('Combo ×2');
  await expect.poll(readHeard).toHaveLength(2);
  const [first, second] = await readHeard();
  expect(first).toBe(1);
  expect(second).toBeGreaterThan(1);

  await page.keyboard.press('p');
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('switch', { name: 'Sound' }).click();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(page.getByTestId('details')).toContainText('of 1 objects');
  expect(await readHeard()).toHaveLength(2);

  // The choice is kept for the next visit.
  await page.goto('/#settings');
  await expect(page.getByRole('switch', { name: 'Sound' })).not.toBeChecked();
});
