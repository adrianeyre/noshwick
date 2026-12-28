import { expect, type Page } from '@playwright/test';
import { crates, dragMouse, holdUntil, openLevel, readDetails } from './level.ts';
import { CORE } from './core.ts';
import { test } from './drawn-small.ts';

// Far from the hole, so that nothing is swallowed on the way.
const LEVEL = crates([[25, 25]]);

/** Waits until the hole has moved by more than 1 m on one axis from somewhere. */
async function expectMoved(page: Page, axis: 'x' | 'z', direction: 1 | -1, from = 0): Promise<void> {
  await expect(async () => expect(((await readDetails(page))[axis] - from) * direction).toBeGreaterThan(1)).toPass();
}

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

test('dragging the mouse anywhere steers the hole and starts the timer', CORE, async ({ page }) => {
  await openLevel(page, LEVEL);
  await expect(page.getByRole('timer')).toHaveText('60');
  await expect(page.getByText('Drag or tap')).toBeVisible({ timeout: 15_000 });

  await dragMouse(page, 100, 0);
  await expectMoved(page, 'x', 1);
  await dragMouse(page, 0, -100);
  await expectMoved(page, 'z', -1);

  await expect(page.getByText('Drag or tap')).toBeHidden();
  await expect(page.getByRole('timer')).not.toHaveText('60');
});

test('arrow keys and WASD steer', async ({ page }) => {
  await openLevel(page, LEVEL);

  await holdUntil(page, 'ArrowRight', ({ x }) => x > 2);
  await holdUntil(page, 'KeyW', ({ z }) => z < -2);
  await holdUntil(page, 'ArrowDown', ({ z }) => z > 1);
  await holdUntil(page, 'KeyA', ({ x }) => x < 1);
});

test('a finger steers without scrolling, zooming or refreshing the page', CORE, async ({ browser, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium can send real touch gestures');
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await openLevel(page, LEVEL);
  let loads = 0;
  page.on('load', () => (loads += 1));
  const client = await context.newCDPSession(page);

  // Downwards, as in pull to refresh.
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 195, y: 450 }] });
  for (let y = 460; y <= 700; y += 10) {
    // oxlint-disable-next-line no-await-in-loop
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 195, y }] });
  }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expectMoved(page, 'z', 1);
  await client.send('Input.synthesizePinchGesture', { x: 195, y: 650, scaleFactor: 2, gestureSourceType: 'touch' });

  expect(await page.evaluate(() => [window.scrollX, window.scrollY, window.visualViewport?.scale])).toEqual([0, 0, 1]);
  expect(loads).toBe(0);
  await context.close();
});

test('losing focus pauses the Level until the player resumes it', async ({ page }) => {
  await openLevel(page, LEVEL);
  await page.keyboard.down('ArrowRight');
  await expectMoved(page, 'x', 1);

  await page.evaluate(() => window.dispatchEvent(new Event('blur')));

  const dialog = page.getByRole('dialog', { name: 'Paused' });
  await expect(dialog).toBeVisible();
  const timeLeft = await page.getByRole('timer', { includeHidden: true }).textContent();
  await page.waitForTimeout(1_500);
  await expect(page.getByRole('timer', { includeHidden: true })).toHaveText(timeLeft!);
  await page.keyboard.up('ArrowRight');

  await page.getByRole('button', { name: 'Resume' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('timer')).not.toHaveText(timeLeft!);
});
