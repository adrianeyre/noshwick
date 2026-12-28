import { expect, type Page } from '@playwright/test';
import { clearCourse } from './courses.ts';
import { ID, keep, swallowAhead } from './maker.ts';
import { expectMap, stop } from './map.ts';
import { clears, EMPTY, readStored, store } from './save.ts';
import { serveSite, type Site } from './site.ts';
import { test as visit } from './visit.ts';

const test = visit.extend<{ site: Site }>({
  // oxlint-disable-next-line no-empty-pattern -- Playwright reads what a fixture needs from this
  site: async ({}, provide) => {
    const site = await serveSite();
    await provide(site);
    await site.close();
  },
});
test.use({ serviceWorkers: 'allow' });

const AWAY = 'Not on this device, so it needs a connection.';
const version = (page: Page) => page.getByRole('contentinfo');
const update = (page: Page) => page.getByRole('button', { name: 'Update now' });

async function expectPlayable(page: Page): Promise<void> {
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 45_000 });
  await expect(page.getByTestId('scene')).toHaveAttribute('data-models', 'drawn', { timeout: 60_000 });
}

/** Waits until this version of the site is on the device and answers for it. */
async function waitUntilKept(page: Page): Promise<void> {
  await page.waitForFunction(async () => (await navigator.serviceWorker.ready).active?.state === 'activated' && navigator.serviceWorker.controller !== null, undefined, { timeout: 60_000 });
}

/** Looks for a new version, as a browser does by itself, and waits until it is on the device. */
async function waitForUpdate(page: Page): Promise<void> {
  await page.evaluate(async () => (await navigator.serviceWorker.ready).update());
  await page.waitForFunction(async () => (await navigator.serviceWorker.ready).waiting !== null, undefined, { timeout: 60_000 });
}

/** Waits until every file that a Level draws is on the device. */
const waitUntilDownloaded = (page: Page, id: string) => page.waitForFunction((wanted) => localStorage.getItem('noshwick.downloaded')?.includes(`"${wanted}"`), id, { timeout: 90_000 });
const readWorlds = (page: Page) => page.evaluate(async () => (await (await caches.open('noshwick-worlds')).keys()).map(({ url }) => new URL(url).pathname));
/** Marks the page, to tell later whether it has been reloaded. */
const mark = (page: Page) => page.evaluate(() => Object.assign(window, { stillHere: true }));
const isMarked = (page: Page) => page.evaluate(() => 'stillHere' in window);

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

test('a Level that has been played opens again without the network, and the others say that they need it', async ({ page, context, baseURL }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  // What keeps the game on the device asks no other site for anything either.
  const elsewhere: string[] = [];
  context.on('request', (request) => {
    const { origin, protocol } = new URL(request.url());
    if (protocol.startsWith('http') && origin !== new URL(baseURL!).origin) elsewhere.push(request.url());
  });
  await page.goto('/?unlocked#farmyard/1');
  await expectPlayable(page);
  await page.goto('/?unlocked#farmyard/2');
  await expectPlayable(page);
  await waitUntilKept(page);
  await page.goto('/?unlocked#course/2');
  await expect(stop(page, 'Farmyard')).not.toContainText(AWAY);
  await expect(stop(page, 'Harbour')).not.toContainText(AWAY);

  // The next two in the Course have been fetched ahead.
  await waitUntilDownloaded(page, 'supermarket/2');
  await context.setOffline(true);
  await expect(stop(page, 'Harbour')).toContainText(AWAY);
  // oxlint-disable-next-line no-await-in-loop
  for (const name of ['Farmyard', 'School', 'Supermarket']) await expect(stop(page, name)).not.toContainText(AWAY);
  // As when the game is opened on a train.
  await page.reload();
  await expect(stop(page, 'Harbour')).toContainText(AWAY);
  await expect(stop(page, 'Farmyard')).not.toContainText(AWAY);
  await page.goto('/?unlocked#course/10');
  await expect(stop(page, 'Farmyard')).toContainText(AWAY);
  await page.goto('/?unlocked#course/1');
  await expectMap(page, 1);
  await stop(page, 'Farmyard').click();
  await expectPlayable(page);

  // The same in Endless, which plays Level 2, and every other screen is there too.
  await page.goto('/?unlocked#endless');
  await expect(page.getByRole('link', { name: /^Harbour/ })).toContainText(AWAY);
  await expect(page.getByRole('link', { name: /^Farmyard/ })).not.toContainText(AWAY);
  /* oxlint-disable no-await-in-loop */
  for (const [id, name] of [['album', 'Album'], ['shop', 'Shop'], ['avatar', 'Avatar'], ['credits', 'Credits']]) {
    await page.goto(`/?unlocked#${id}`);
    await expect(page.getByRole('heading', { name: name!, level: 1 })).toBeVisible();
  }
  /* oxlint-enable no-await-in-loop */

  await page.goto('/?unlocked#harbour/1');
  await expect(page.getByRole('alert')).toContainText('Harbour could not be downloaded');
  await context.setOffline(false);
  await page.goto('/?unlocked#');
  await expect(stop(page, 'Harbour')).not.toContainText(AWAY);
  expect(errors).toEqual([]);
  expect(elsewhere).toEqual([]);
});

test('a Level opens without the network at a higher quality than it was downloaded for', async ({ page, context }) => {
  await page.goto('/?unlocked&details#farmyard/1');
  await expectPlayable(page);
  await waitUntilKept(page);
  await context.setOffline(true);
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'medium'));
  await page.reload();
  await page.goto('/?unlocked&details#farmyard/1');
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 45_000 });
  await expect(page.getByTestId('details')).toContainText('at medium quality', { timeout: 20_000 });
});

test('without a connection, the button at the top plays a Level that can be played', async ({ page, context }) => {
  // Level 1 is cleared in the City and the Farmyard, so the next would be that of the School.
  await store(page, { ...EMPTY, levels: clearCourse(1, 2) });
  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));
  await page.goto('/#supermarket/1');
  await page.reload();
  await expectPlayable(page);
  await waitUntilKept(page);
  await page.goto('/#');
  await expect(page.getByRole('link', { name: 'Play School' })).toBeVisible();

  await context.setOffline(true);
  await page.getByRole('link', { name: 'Play Supermarket' }).click();
  await expectPlayable(page);
});

const card = (page: Page) => page.getByRole('region', { name: 'Play without the internet' });
const start = (page: Page) => card(page).getByRole('button', { name: 'Download everything' });
const everything = (page: Page) => expect(card(page)).toContainText(/Everything is on this device at low quality, which is \d+ MB\./, { timeout: 120_000 });

test.describe('downloading everything', () => {
  test('says how large it is, can be stopped, carries on later, and then every World plays offline', async ({ page, context }) => {
    test.setTimeout(900_000);
    const gate = { isOpen: false, count: 0, waiting: [] as (() => void)[] };
    await context.route(/\/assets\/[^/]*\.glb$/, async (route) => {
      gate.count += 1;
      if (!gate.isOpen && gate.count > 60) await new Promise<void>((resolve) => gate.waiting.push(resolve));
      await route.continue().catch(() => {});
    });
    await page.goto('/?unlocked#settings');
    await expect(card(page)).toContainText(/At low quality that is \d+ MB\. None of it is on this device yet\./);
    await start(page).click();
    const progress = card(page).getByRole('progressbar', { name: 'Downloading everything' });
    await expect.poll(() => progress.evaluate((bar: HTMLProgressElement) => bar.position)).toBeGreaterThan(0.02);
    await expect(card(page).getByText(/^\d+ of \d+ MB$/)).toBeVisible();

    await card(page).getByRole('button', { name: 'Stop' }).click();
    await expect(progress).toBeHidden();
    await expect(card(page)).toContainText(/\d+(\.\d)? MB of it is on this device already\./);
    const before = (await readWorlds(page)).length;
    expect(before).toBeGreaterThan(10);
    gate.isOpen = true;
    for (const go of gate.waiting) go();

    // Later, after the game has been closed.
    await page.reload();
    await expect(card(page)).toContainText('of it is on this device already');
    const asked: string[] = [];
    page.on('request', (request) => asked.push(new URL(request.url()).pathname));
    const held = new Set(await readWorlds(page));
    await start(page).click();
    await everything(page);
    expect(asked.filter((url) => held.has(url))).toEqual([]);
    await waitUntilKept(page);

    await context.setOffline(true);
    await page.goto('/?unlocked#');
    await expect(page.getByRole('link', { name: /needs a connection/ })).toHaveCount(0);
    /* oxlint-disable no-await-in-loop */
    for (const id of ['city/1', 'farmyard/2', 'school/5', 'supermarket/8', 'kitchen/10', 'bedroom/1', 'garden/2', 'building-site/5', 'airport/8', 'harbour/10', 'sushi-bar/1', 'arctic/2', 'coral-reef/5', 'beach/8', 'ancient-egypt/10', 'stone-age-camp/1', 'robot-factory/2', 'haunted-house/5']) {
      await page.goto(`/?unlocked#${id}`);
      await expectPlayable(page);
    }
    /* oxlint-enable no-await-in-loop */
  });

  test('says when the device has no room, and what is there still works', async ({ page }) => {
    await page.goto('/?unlocked#farmyard/1');
    await expectPlayable(page);
    await page.addInitScript(() => {
      Cache.prototype.put = async () => {
        throw new DOMException('full', 'QuotaExceededError');
      };
    });
    await page.goto('/?unlocked#settings');
    await page.reload();
    await start(page).click();
    await expect(card(page)).toContainText(/This device has no room for the rest, which is \d+ MB\. What is already here still works\./);
    await expect(card(page).getByRole('button', { name: 'Carry on downloading' })).toBeVisible();
    await page.goto('/?unlocked#farmyard/1');
    await expectPlayable(page);
  });

  test('says when the connection goes', async ({ page }) => {
    // The service worker may take over at any moment, and what it passes on can't be stopped by every browser's test driver.
    await page.addInitScript(() => {
      const real = window.fetch;
      Object.assign(window, { isLost: true });
      window.fetch = (...request) => ('isLost' in window && window.isLost && String(request[0]).includes('/assets/skyscraper-') ? Promise.reject(new TypeError('connection lost')) : real(...request));
    });
    await page.goto('/#settings');
    await start(page).click();
    await expect(card(page)).toContainText('The download stopped. Check your connection', { timeout: 120_000 });
    await page.evaluate(() => Object.assign(window, { isLost: false }));
    await card(page).getByRole('button', { name: 'Carry on downloading' }).click();
    await everything(page);
  });

  test('says after an update whether something needs downloading again', async ({ page, site }) => {
    test.skip(Boolean(process.env['BASE_URL']?.startsWith('https://')), 'The live site can’t be replaced');
    test.setTimeout(400_000);
    await page.goto(`${site.url}/#settings`);
    await waitUntilKept(page);
    await start(page).click();
    await everything(page);
    site.deploy();
    await waitForUpdate(page);
    await page.goto(`${site.url}/#`);
    await update(page).click();
    await expect(version(page)).toContainText('(fffffff)', { timeout: 30_000 });
    // The update brought what had changed.
    await page.goto(`${site.url}/#settings`);
    await everything(page);

    // As if there had been no room for it.
    await page.evaluate(async (urls) => {
      const cache = await caches.open('noshwick-worlds');
      for (const url of urls) await cache.delete(url);
    }, [...site.changed.after]);
    await page.reload();
    await expect(card(page)).toContainText(/Some of it needs downloading again: 0\.\d MB has changed or gone/);
    await start(page).click();
    await everything(page);
    expect(await readWorlds(page)).not.toContain(site.changed.before[0]);
  });
});

test.describe('an update', () => {
  test.skip(Boolean(process.env['BASE_URL']?.startsWith('https://')), 'The live site can’t be replaced');

  test('waits for the player, keeps their progress and brings their Levels with it', async ({ page, context, site }) => {
    await store(page, { ...EMPTY, levels: clears('city', 3), coins: 70 }, site.url);
    await page.goto(`${site.url}/#farmyard/1`);
    await expectPlayable(page);
    await waitUntilKept(page);
    await mark(page);

    site.deploy();
    await waitForUpdate(page);
    // Nothing happens in a Level.
    await page.waitForTimeout(1000);
    await expect(page.getByRole('timer')).toBeVisible();
    await expect(update(page)).toHaveCount(0);

    await page.getByRole('button', { name: 'Pause' }).click();
    await page.getByRole('link', { name: 'Leave Level' }).click();
    await expect(update(page)).toBeVisible();
    expect(await isMarked(page)).toBe(true);
    await expect(version(page)).not.toContainText('fffffff');
    const { progress } = await readStored(page);

    await update(page).click();
    await expect(version(page)).toContainText('(fffffff)', { timeout: 30_000 });
    await expect(update(page)).toHaveCount(0);
    expect((await readStored(page))['progress']).toEqual(progress);

    // The Farmyard has a new chicken and new Levels, which are there although it has not been played since.
    await context.setOffline(true);
    await page.reload();
    // What needs a connection is marked a moment later, which moves everything below it.
    await expect(page.getByText(AWAY).first()).toBeVisible();
    await stop(page, 'Farmyard').click();
    await expectPlayable(page);
    expect(await readWorlds(page)).toEqual(expect.arrayContaining([...site.changed.after]));
  });

  test('that one tab takes leaves the Level in another alone', async ({ page, context, site }) => {
    await page.goto(`${site.url}/?unlocked#farmyard/1`);
    await expectPlayable(page);
    await waitUntilKept(page);
    await mark(page);
    const other = await context.newPage();
    await other.goto(`${site.url}/?unlocked`);
    site.deploy();
    await waitForUpdate(other);
    await update(other).click();
    await expect(version(other)).toContainText('(fffffff)', { timeout: 30_000 });

    await page.bringToFront();
    expect(await isMarked(page)).toBe(true);
    await expect(page.getByRole('timer')).toBeVisible();
    // Its own code is still there, and the Map offers the new version.
    await page.goto(`${site.url}/?unlocked#album`);
    await expect(page.getByRole('heading', { name: 'Album', level: 1 })).toBeVisible();
    expect(await isMarked(page)).toBe(true);
    await page.goto(`${site.url}/?unlocked#`);
    await update(page).click();
    await expect(version(page)).toContainText('(fffffff)', { timeout: 30_000 });
  });

  test('comes by itself once the game has been closed', async ({ page, context, site }) => {
    await page.goto(site.url);
    await waitUntilKept(page);
    site.deploy();
    await waitForUpdate(page);
    // Keeps the browser open.
    const blank = await context.newPage();
    await page.close();
    // The browser changes over once it has noticed that nothing is open. Each try needs its own tab, because WebKit goes on showing the old page in one that has already shown it.
    await expect(async () => {
      await blank.waitForTimeout(1000);
      const later = await context.newPage();
      try {
        await later.goto(site.url);
        await expect(version(later)).toContainText('(fffffff)', { timeout: 3000 });
      } finally {
        await later.close();
      }
    }).toPass({ timeout: 60_000 });
  });

  test('is one press away when a page is too old to download a Level', async ({ page, site }) => {
    // The Map would fetch this Level ahead, and then there would be nothing left to download.
    await page.goto(`${site.url}/?unlocked#album`);
    await waitUntilKept(page);
    await page.waitForLoadState('networkidle');
    site.deploy();
    await page.goto(`${site.url}/?unlocked#farmyard/1`);
    await expect(page.getByRole('alert')).toContainText('There is a new version of Farmyard');
    await page.getByRole('button', { name: 'Reload' }).click();
    await expectPlayable(page);
    expect(await readWorlds(page)).toEqual(expect.arrayContaining([...site.changed.after]));
  });
});

test('a Level that the player has made is played and changed without the network once its things are here, and says so before', async ({ page, context }) => {
  await keep(page, [{}]);
  await waitUntilKept(page);
  await page.goto('/#my-levels');
  const mine = page.locator('.my-level');
  await expect(mine).toBeVisible();
  await context.setOffline(true);
  await expect(mine).toContainText('playing it needs a connection');
  await context.setOffline(false);
  await expect(mine).not.toContainText('needs a connection');
  await page.getByRole('link', { name: 'Play: Busy Street' }).click();
  await expectPlayable(page);

  await context.setOffline(true);
  await page.goto('/#my-levels');
  await expect(mine).not.toContainText('needs a connection');
  await page.reload();
  await page.getByRole('link', { name: 'Play: Busy Street' }).click();
  await swallowAhead(page);
  await page.getByRole('button', { name: 'Back to My Levels' }).click();
  await expect(mine).toContainText('Best Score');

  // The Level maker has never been opened before.
  await page.getByRole('link', { name: 'Edit: Busy Street' }).click();
  await expect(page.getByTestId('floor').locator('canvas')).toBeVisible({ timeout: 60_000 });
  await page.getByRole('button', { name: 'Traffic cone', exact: true }).click();
  await page.getByRole('button', { name: 'Place it for me' }).click();
  await expect.poll(() => page.evaluate((id) => localStorage.getItem(`noshwick.my-level.${id}`)?.split('traffic cone').length, ID)).toBe(4);
});
