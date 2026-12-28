import { expect, type Page } from '@playwright/test';
import { expectMap, stop } from './map.ts';
import { test } from './visit.ts';

const MODELS = /\/assets\/[^/]+\.glb$/;
/** What only some Levels draw: Level 1 of the City and of the Farmyard, that of the School, and those that come later. */
const SOON = [/\/assets\/taxi-low-/, /\/assets\/windmill-low-/];
const THIRD = /\/assets\/seesaw-/;
const LATER = /\/assets\/(skyscraper|scooter|barn|trolley|supermarket|examples)-/;

/** Lists the packs and models that the page asks for from now on. */
function watchDownloads(page: Page): string[] {
  const urls: string[] = [];
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (/\.(glb|levels)$/.test(pathname)) urls.push(pathname);
  });
  return urls;
}

/** The addresses of everything on the device. */
function readDevice(page: Page): Promise<string[]> {
  return page.evaluate(async () => (await (await caches.open('noshwick-worlds')).keys()).map(({ url }) => new URL(url).pathname));
}

/** Waits until every file that a Level draws is on the device. */
const waitUntilDownloaded = (page: Page, id: string) => page.waitForFunction((wanted) => localStorage.getItem('noshwick.downloaded')?.includes(`"${wanted}"`), id, { timeout: 90_000 });

async function expectPlayable(page: Page): Promise<void> {
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 45_000 });
  await expect(page.getByTestId('scene')).toHaveAttribute('data-models', 'drawn', { timeout: 60_000 });
}

/** Takes the network away, and waits for the marks on the Map that say so, which move what is below them. */
async function goOffline(page: Page): Promise<void> {
  await page.context().setOffline(true);
  await expect(page.getByText('Not on this device, so it needs a connection.').first()).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  test.slow();
  // The smallest files, so that these tests are about the network and not about its speed.
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

const has = (urls: readonly string[], ...wanted: readonly RegExp[]) => wanted.every((each) => urls.some((url) => each.test(url)));

test('opening the game downloads only the next two Levels, and playing one goes on with the next two', async ({ page }) => {
  const downloads = watchDownloads(page);
  await page.goto('/');
  await expectMap(page);
  await expect.poll(() => has(downloads, ...SOON), { timeout: 30_000 }).toBe(true);
  await page.waitForLoadState('networkidle');
  expect(downloads.filter((url) => LATER.test(url) || THIRD.test(url))).toEqual([]);

  await page.goto('/#city/1');
  await expectPlayable(page);
  await expect.poll(() => has(downloads, THIRD), { timeout: 30_000 }).toBe(true);
  await page.waitForLoadState('networkidle');
  expect(downloads.filter((url) => LATER.test(url))).toEqual([]);
  // What they share is downloaded once.
  expect(downloads.length).toBe(new Set(downloads).size);
});

test('nothing is downloaded ahead when the browser asks to save data', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));
  const downloads = watchDownloads(page);
  await page.goto('/');
  await expectMap(page);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);
  // The Avatar on the Map is not part of a Level.
  expect(downloads.filter((url) => SOON[0]!.test(url) || url.endsWith('.levels'))).toEqual([]);
  await page.goto('/#city/1');
  await expectPlayable(page);
  await page.waitForTimeout(2000);
  expect(has(downloads, SOON[0]!)).toBe(true);
  expect(has(downloads, SOON[1]!)).toBe(false);
});

test('models that two Worlds share are downloaded once', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));
  const downloads = watchDownloads(page);
  await page.goto('/?unlocked#city/1');
  await expectPlayable(page);
  await page.goto('/?unlocked#school/1');
  await expectPlayable(page);
  expect(has(downloads, /\/assets\/city-/, /\/assets\/school-/)).toBe(true);
  expect(downloads.length).toBe(new Set(downloads).size);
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

test('a Level whose better models are lost with the connection opens with the simple ones', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'medium'));
  await page.route(/\/assets\/[^/]*-medium-[^/]*\.glb$/, (route) => route.abort('connectionfailed'));
  await page.goto('/?unlocked#farmyard/2');
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 60_000 });
});

test('a Level that is not on the device shows how its download is going, on a slow network', async ({ page }) => {
  const held = Promise.withResolvers<void>();
  let count = 0;
  await page.route(MODELS, async (route) => {
    count += 1;
    // The first few arrive, and the rest wait.
    if (count > 12) await held.promise;
    await route.continue();
  });
  await page.goto('/?unlocked#farmyard/1');

  await expect(page.getByRole('heading', { name: 'Downloading Farmyard' })).toBeVisible();
  const progress = page.getByRole('progressbar', { name: 'Downloading Farmyard' });
  await expect.poll(() => progress.evaluate((bar: HTMLProgressElement) => bar.position)).toBeGreaterThan(0.05);
  expect(await progress.evaluate((bar: HTMLProgressElement) => bar.position)).toBeLessThan(1);
  await expect(page.getByText(/^\d+(\.\d)? of \d+(\.\d)? MB$/)).toBeVisible();
  await expect(page.getByRole('timer')).toBeHidden();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  held.resolve();
  await expectPlayable(page);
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

test('the code that plays a Level can also be tried again', async ({ page }) => {
  const code = /\/assets\/PlayScreen-/;
  await page.route(code, (route) => route.abort('connectionfailed'));
  await page.goto('/?unlocked#farmyard/1');
  await expect(page.getByRole('alert')).toContainText('Farmyard could not be downloaded', { timeout: 60_000 });

  await page.unroute(code);
  await page.getByRole('button', { name: 'Try again' }).click();
  await expectPlayable(page);
});

test('Levels on the device open without the network, also at a later visit', async ({ page, context }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/?unlocked#farmyard/1');
  await expectPlayable(page);
  await waitUntilDownloaded(page, 'supermarket/1');
  await page.goto('/?unlocked#');
  await goOffline(page);
  // Another Level, which was fetched ahead and has not been opened before.
  await stop(page, 'School').click();
  await expectPlayable(page);
  await context.setOffline(false);

  await page.goto('/?unlocked#course/1');
  await page.reload();
  await page.waitForLoadState('networkidle');
  await goOffline(page);
  await stop(page, 'Supermarket').click();
  await expectPlayable(page);
  await expect(page.getByTestId('scene')).toHaveAttribute('data-avatar', 'drawn', { timeout: 60_000 });

  // One that isn't on the device says so, and can be tried again once the network is back.
  await page.goto('/?unlocked#examples/luggage-belt');
  await expect(page.getByRole('alert')).toContainText('Luggage belt could not be downloaded');
  await context.setOffline(false);
  await page.getByRole('button', { name: 'Try again' }).click();
  await expectPlayable(page);
  expect(errors).toEqual([]);
});

// The people that a bell lets out and the parts of a crane belong to a Mechanic, so no Level lists them among its objects.
for (const [world, name] of [['school', 'School'], ['building-site', 'Building site']] as const) {
  test(`the ${name} opens without the network, with what its Mechanic brings`, async ({ page }) => {
    await page.goto(`/?unlocked#${world}/10`);
    await expectPlayable(page);
    await page.goto('/?unlocked#course/10');
    await page.reload();
    await page.waitForLoadState('networkidle');
    await goOffline(page);
    await stop(page, name).click();
    await expectPlayable(page);
  });
}

test('a new version of a Level replaces the old one, and never mixes with it', async ({ page }) => {
  await page.goto('/?unlocked#farmyard/8');
  await expectPlayable(page);
  await waitUntilDownloaded(page, 'supermarket/8');
  await page.waitForLoadState('networkidle');
  const current = (await readDevice(page)).toSorted();
  const changed = [/\/cow-low-/, /\/farmyard-/].map((each) => current.find((url) => each.test(url))!);

  // As if the cow and the Levels had been different at the last visit.
  await page.evaluate(async (urls) => {
    const cache = await caches.open('noshwick-worlds');
    for (const url of urls) await cache.delete(url);
    await cache.put('/assets/cow-low-oldoldol.glb', new Response('an older cow'));
    await cache.put('/assets/farmyard-oldoldol.levels', new Response('older Levels'));
  }, changed);
  const downloads = watchDownloads(page);
  await page.reload();
  await expectPlayable(page);
  await page.waitForLoadState('networkidle');

  // What is no longer used is gone, and what still is has not been downloaded again.
  expect(downloads.toSorted()).toEqual(changed.toSorted());
  expect((await readDevice(page)).toSorted()).toEqual(current);
});

test('a page that is older than the site asks to be reloaded', async ({ page }) => {
  await page.route(MODELS, (route) => route.fulfill({ status: 404, body: 'Not found' }));
  await page.goto('/?unlocked#farmyard/1');
  await expect(page.getByRole('alert')).toContainText('There is a new version of Farmyard');

  await page.unroute(MODELS);
  await page.getByRole('button', { name: 'Reload' }).click();
  await expectPlayable(page);
});
