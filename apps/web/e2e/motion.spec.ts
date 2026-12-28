import { expect, test, type Page } from '@playwright/test';
import { crates, swapLevel } from './level.ts';

/** A Level with a bomb, a Power-up and something hidden, which all move by themselves. */
function busy() {
  const level = crates([[20, 20], [-4, -5]]);
  Object.assign(level.objects, { blanket: { shape: 'box', size: [1.6, 1.2, 1.6], material: 'soft' } });
  level.layout.placements.push({ kind: 'blanket', x: -4, z: -5 } as (typeof level.layout.placements)[number]);
  return {
    ...level,
    obstacles: [{ type: 'bomb', x: 3, z: -4, scale: 0.7, seconds: 5 }],
    powerUps: [{ type: 'magnet', x: 3, z: 3 }],
    mechanics: [{ type: 'hide', under: ['blanket'] }],
  };
}

async function openBusy(page: Page): Promise<void> {
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
  await swapLevel(page, 'examples/first-steps', busy());
  await page.goto('/#examples/first-steps');
  await expect(page.getByTestId('scene')).not.toHaveAttribute('data-models', 'loading', { timeout: 60_000 });
  await expect(page.getByTestId('scene')).not.toHaveAttribute('data-avatar', 'loading', { timeout: 60_000 });
}

/** Whether anything beside the hole looks different half a second later. The Avatar is on the other side, because it always blinks. */
async function moves(page: Page): Promise<boolean> {
  const { width, height } = page.viewportSize()!;
  const clip = { x: width * 0.52, y: 0, width: width * 0.48, height };
  const before = await page.screenshot({ clip });
  await page.waitForTimeout(500);
  return !before.equals(await page.screenshot({ clip }));
}

test.beforeEach(() => test.slow());

test.describe('on a device that asks for less motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('nothing in a Level moves by itself, until the player asks for movement', async ({ page }) => {
    await openBusy(page);
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
    // What has just loaded still appears gradually.
    await expect.poll(() => moves(page), { timeout: 30_000 }).toBe(false);
    expect(await moves(page)).toBe(false);

    await page.getByRole('button', { name: 'Pause' }).click();
    await page.getByRole('button', { name: 'Settings' }).click();
    const motion = page.getByRole('combobox', { name: 'Movement' });
    await expect(motion.locator('option:checked')).toHaveText('Same as this device (reduced)');
    await motion.selectOption('Full');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'full');
    await page.getByRole('button', { name: 'Done' }).click();
    await page.getByRole('button', { name: 'Resume' }).click();
    expect(await moves(page)).toBe(true);

    // The player's own choice stays, whatever the device says.
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'full');
  });

  test('warnings are still shown, and hold still', async ({ page }) => {
    await page.goto('/');
    const read = () => page.evaluate(() => {
      const bell = document.createElement('div');
      bell.className = 'bell';
      bell.innerHTML = '<svg viewBox="0 0 24 24"></svg>';
      document.body.append(bell);
      const { animationName } = getComputedStyle(bell.firstElementChild!);
      const isShown = bell.getClientRects().length > 0;
      bell.remove();
      return { animationName, isShown };
    });
    expect(await read()).toEqual({ animationName: 'none', isShown: true });
    await page.evaluate(() => localStorage.setItem('noshwick.settings', JSON.stringify({ motion: 'full' })));
    await page.reload();
    expect(await read()).toEqual({ animationName: 'ring', isShown: true });
  });
});

test('the device can change its mind while the game is open', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#settings');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-motion', 'full');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(html).toHaveAttribute('data-motion', 'reduced');
  await page.getByRole('combobox', { name: 'Movement' }).selectOption('Full');
  await expect(html).toHaveAttribute('data-motion', 'full');
  await page.getByRole('combobox', { name: 'Movement' }).selectOption('device');
  await expect(html).toHaveAttribute('data-motion', 'reduced');
});
