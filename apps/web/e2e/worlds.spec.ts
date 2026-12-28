import { expect, type Page } from '@playwright/test';
import { test } from './visit.ts';

/** Lists the packs and models that the page asks for from now on. */
function watchDownloads(page: Page): string[] {
  const urls: string[] = [];
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (/\.(glb|levels)$/.test(pathname)) urls.push(pathname);
  });
  return urls;
}

async function expectPlayable(page: Page): Promise<void> {
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 45_000 });
  await expect(page.getByTestId('scene')).toHaveAttribute('data-models', 'drawn', { timeout: 60_000 });
}

test.beforeEach(async ({ page }) => {
  test.slow();
  // The smallest files, so that these tests are about the network and not about its speed.
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

test('a Level opens only once every file that it draws is there, and never stops to wait', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'medium'));
  const held = Promise.withResolvers<void>();
  // One better model is late.
  await page.route(/\/assets\/sheep-medium-/, async (route) => {
    await held.promise;
    await route.continue();
  });
  await page.goto('/?unlocked#farmyard/2');
  const progress = page.getByRole('progressbar', { name: 'Downloading Farmyard' });
  await expect.poll(() => progress.evaluate((bar: HTMLProgressElement) => bar.position), { timeout: 60_000 }).toBeGreaterThan(0.9);
  await page.waitForTimeout(1000);
  await expect(page.getByRole('timer')).toBeHidden();
  const late = watchDownloads(page);
  held.resolve();
  await expectPlayable(page);
  // Everything that it reads is on the device by now. The rest is for the Levels after it.
  expect(late.filter((url) => /\/assets\/(sheep|farmyard)-/.test(url))).toEqual([]);
});

test('a failed download can be tried again without reloading the page', async ({ page }) => {
  // Nothing is fetched ahead, so that only this Level is counted.
  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));
  await page.goto('/?details&unlocked');
  await page.evaluate(() => Object.assign(window, { stillHere: true }));
  await page.route(/\/assets\/(sheep|barn)-/, (route) => route.abort('connectionfailed'));
  await page.goto('/?details&unlocked#farmyard/2');

  await expect(page.getByRole('alert')).toContainText('Farmyard could not be downloaded');
  await expect(page.getByRole('timer')).toBeHidden();
  // Still failing.
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('alert')).toContainText('Farmyard could not be downloaded');

  await page.unroute(/\/assets\/(sheep|barn)-/);
  const downloads = watchDownloads(page);
  await page.getByRole('button', { name: 'Try again' }).click();
  await expectPlayable(page);

  expect(await page.evaluate(() => 'stillHere' in window)).toBe(true);
  // It carried on from what had already arrived.
  expect(downloads.length).toBeLessThan(40);
  expect(downloads.filter((url) => url.includes('/barn-'))).toHaveLength(1);
});
