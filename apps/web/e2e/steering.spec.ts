import { expect, test, type Page } from '@playwright/test';
import { crates, dragMouse, holdUntil, openLevel, readDetails } from './level.ts';

// Far from the hole, so that nothing is swallowed on the way.
const LEVEL = crates([[25, 25]]);

/** Waits until the hole has moved by more than 1 m on one axis from somewhere. */
async function expectMoved(page: Page, axis: 'x' | 'z', direction: 1 | -1, from = 0): Promise<void> {
  await expect(async () => expect(((await readDetails(page))[axis] - from) * direction).toBeGreaterThan(1)).toPass();
}

test('dragging the mouse anywhere steers the hole and starts the timer', async ({ page }) => {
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

test('a tap or a click sends the hole to that place, without a drag', async ({ page }) => {
  await openLevel(page, LEVEL);
  const { width, height } = page.viewportSize()!;
  const { screen } = await readDetails(page);
  const place = { x: (screen.left + screen.right) / 2 + width * 0.25, y: (screen.top + screen.bottom) / 2 - height * 0.15 };
  await page.mouse.click(place.x, place.y);
  await expectMoved(page, 'x', 1);
  await expectMoved(page, 'z', -1);
  // It stops there by itself.
  await expect(async () => {
    const before = await readDetails(page);
    await page.waitForTimeout(500);
    const after = await readDetails(page);
    expect([after.x, after.z]).toEqual([before.x, before.z]);
  }).toPass();
});

test('letters do nothing when they are turned off, and the arrow keys still steer', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('noshwick.settings', JSON.stringify({ shortcuts: false })));
  await openLevel(page, LEVEL);
  await page.keyboard.press('KeyP');
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(600);
  await page.keyboard.up('KeyD');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect((await readDetails(page)).x).toBe(0);
  await holdUntil(page, 'ArrowRight', ({ x }) => x > 2);
});

test('arrow keys and WASD steer', async ({ page }) => {
  await openLevel(page, LEVEL);

  await holdUntil(page, 'ArrowRight', ({ x }) => x > 2);
  await holdUntil(page, 'KeyW', ({ z }) => z < -2);
  await holdUntil(page, 'ArrowDown', ({ z }) => z > 1);
  await holdUntil(page, 'KeyA', ({ x }) => x < 1);
});

/** The game reads the gamepad once in each frame, and a slow computer can take longer than 100 ms to draw one. */
async function waitForFrames(page: Page): Promise<void> {
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
}

test('the player can change between mouse, keys and gamepad in the middle of a Level', async ({ page }) => {
  await page.addInitScript(() => {
    const pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) };
    Object.assign(window, { pad });
    navigator.getGamepads = () => [null, pad as unknown as Gamepad, null, null];
  });
  const tilt = (x: number, z: number) =>
    page.evaluate((axes) => Object.assign((window as unknown as { pad: object }).pad, { axes }), [x, z, 0, 0]);
  const press = async (button: number) => {
    const set = (pressed: boolean) =>
      page.evaluate(
        (change) => ((window as unknown as { pad: Gamepad }).pad.buttons[change.button] as { pressed: boolean }).pressed = change.pressed,
        { button, pressed },
      );
    await set(true);
    await waitForFrames(page);
    await set(false);
    await waitForFrames(page);
  };
  await openLevel(page, LEVEL);

  await dragMouse(page, 100, 0);
  await expectMoved(page, 'x', 1);
  await holdUntil(page, 'ArrowUp', ({ z }) => z < -2);
  const { z } = await readDetails(page);
  await tilt(0, 1);
  await expectMoved(page, 'z', 1, z);
  await tilt(0, 0);
  await dragMouse(page, 50, 0);

  // Start pauses, and the bottom button presses Resume.
  await press(9);
  await expect(page.getByRole('dialog', { name: 'Paused' })).toBeVisible();
  await press(0);
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('a finger steers without scrolling, zooming or refreshing the page', async ({ browser, browserName }) => {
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
