import { expect, test } from '@playwright/test';
import { crates, dragMouse, openLevel } from './level.ts';

test('the player can choose the quality while playing, and it is remembered', async ({ page }) => {
  test.slow();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await openLevel(page, crates([[0, -4], [4, -12], [-8, -20]]));
  const scene = page.getByTestId('scene');
  await expect(scene).toHaveAttribute('data-models', 'drawn', { timeout: 60_000 });

  /* oxlint-disable no-await-in-loop */
  for (const level of ['High', 'Low', 'Medium']) {
    await page.getByRole('button', { name: 'Pause' }).click();
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.getByRole('combobox', { name: 'Graphics quality' }).selectOption(level);
    await page.getByRole('button', { name: 'Done' }).click();
    await page.getByRole('button', { name: 'Resume' }).click();
    await expect(page.getByTestId('details')).toContainText(`at ${level.toLowerCase()} quality`);
  }
  /* oxlint-enable no-await-in-loop */
  await page.goto('/#settings');
  await expect(page.getByRole('combobox', { name: 'Graphics quality' })).toHaveValue('medium');
  await page.reload();
  await expect(page.getByRole('combobox', { name: 'Graphics quality' })).toHaveValue('medium');
  await page.getByRole('combobox', { name: 'Graphics quality' }).selectOption('automatic');
  await expect(page.getByRole('combobox', { name: 'Graphics quality' }).locator('option:checked')).toHaveText(/^Automatic \((high|medium|low)\)$/);
  expect(errors).toEqual([]);
});

/** Makes the device look able to show medium detail, and then draw only a few frames a second. */
function slowDown(): void {
  Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 });
  Object.defineProperty(navigator, 'deviceMemory', { get: () => 4 });
  // Without a graphics card, as in CI, the game would start at low quality.
  for (const context of [WebGLRenderingContext, WebGL2RenderingContext]) {
    const read = context.prototype.getParameter;
    context.prototype.getParameter = function getParameter(this: WebGLRenderingContext, name: number): unknown {
      const value: unknown = read.call(this, name);
      return typeof value === 'string' && /swiftshader|llvmpipe|software/i.test(value) ? 'A graphics card' : value;
    };
  }
  const request = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (draw) => window.setTimeout(() => request(draw), 100);
  window.cancelAnimationFrame = (timer) => window.clearTimeout(timer);
}

test('the game lowers the quality if the frame rate stays low, but never overrules the player', async ({ page }) => {
  test.slow();
  await page.addInitScript(slowDown);
  await openLevel(page, crates([[0, -20], [4, -22], [-8, -20]], { timeLimit: 300 }));
  await expect(page.getByTestId('scene')).toHaveAttribute('data-models', 'drawn', { timeout: 60_000 });
  const details = page.getByTestId('details');
  await expect(details).toContainText('at medium quality');
  await dragMouse(page, 10, 0);
  await expect(details).toContainText('at low quality', { timeout: 60_000 });

  // The next visit starts there.
  await page.goto('/#settings');
  await page.reload();
  const choice = page.getByRole('combobox', { name: 'Graphics quality' });
  await expect(choice.locator('option:checked')).toHaveText('Automatic (low)');

  await choice.selectOption('Medium');
  await openLevel(page, crates([[0, -20], [4, -22], [-8, -20]], { timeLimit: 300 }));
  await expect(page.getByTestId('scene')).toHaveAttribute('data-models', 'drawn', { timeout: 60_000 });
  await dragMouse(page, 10, 0);
  // Longer than it took before.
  await page.waitForTimeout(20_000);
  await expect(details).toContainText('at medium quality');
});
