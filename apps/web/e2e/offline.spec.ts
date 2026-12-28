import { expect, type Page } from '@playwright/test';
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

});
