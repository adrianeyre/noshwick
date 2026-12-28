import { expect, type Page, test } from '@playwright/test';
import { expectMap } from './map.ts';
import { clears, EMPTY, store } from './save.ts';

const card = (page: Page) => page.getByRole('region', { name: 'Install Noshwick' });

/** Offers to install the game, as Chromium does once a page has loaded. */
const offer = (page: Page) =>
  page.evaluate(() => {
    const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt: async () => {
        document.body.dataset['asked'] = 'yes';
      },
    });
    window.dispatchEvent(event);
  });

test('the game has all that a device needs to install it, with its own name and icon', async ({ page, browserName }) => {
  await page.goto('/');
  const address = (await page.locator('link[rel=manifest]').getAttribute('href'))!;
  const manifest = await (await page.request.get(address)).json();
  expect(manifest).toMatchObject({ name: 'Noshwick', short_name: 'Noshwick', start_url: '/', display: 'standalone' });
  expect(manifest.icons.map(({ sizes, purpose }: { sizes: string; purpose: string }) => `${sizes} ${purpose}`)).toEqual(['192x192 any', '512x512 any', '192x192 maskable', '512x512 maskable', '512x512 monochrome']);
  const measure = (src: string) =>
    page.evaluate(async (url) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      return `${image.naturalWidth}x${image.naturalHeight}`;
    }, src);
  // oxlint-disable-next-line no-await-in-loop
  for (const { src, sizes } of [...manifest.icons, ...manifest.screenshots]) expect(await measure(src)).toBe(sizes);
  // iPhones and iPads each use the one of their size.
  for (const link of await page.locator('link[rel=apple-touch-icon]').all()) {
    // oxlint-disable-next-line no-await-in-loop
    expect(await measure((await link.getAttribute('href'))!)).toBe(await link.getAttribute('sizes'));
  }
  if (browserName !== 'chromium') return;
  const session = await page.context().newCDPSession(page);
  const { installabilityErrors } = await session.send('Page.getInstallabilityErrors');
  // Playwright's windows are private, where nothing can be installed.
  expect(installabilityErrors.map(({ errorId }) => errorId).filter((id) => id !== 'in-incognito')).toEqual([]);
});

test('installing is suggested once, after some progress, and can be dismissed', async ({ page }) => {
  await store(page, { ...EMPTY, levels: clears('city', 2) });
  await page.goto('/#');
  await offer(page);
  await expectMap(page);
  await expect(card(page)).toHaveCount(0);

  await store(page, { ...EMPTY, levels: clears('city', 3) });
  await page.goto('/#');
  await offer(page);
  await expect(card(page)).toBeVisible();
  await card(page).getByRole('button', { name: 'Not now' }).click();
  await expect(card(page)).toHaveCount(0);

  await page.reload();
  await offer(page);
  await expectMap(page);
  await expect(card(page)).toHaveCount(0);
  // It can still be found.
  await page.goto('/#settings');
  await card(page).getByRole('button', { name: 'Install' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-asked', 'yes');
});

test('an iPhone is told how to do it, and that progress stays behind', async ({ page }, { project }) => {
  test.skip(project.name !== 'phone', 'Only for an iPhone');
  await store(page, { ...EMPTY, levels: clears('city', 3) });
  await page.goto('/#');
  await expect(card(page)).toContainText('Add to Home Screen');
  await expect(card(page)).toContainText('export it in Settings first');
  await card(page).getByRole('button', { name: 'Got it' }).click();
  await expect(card(page)).toHaveCount(0);
});

test('something is on the screen before the code has arrived', async ({ page }) => {
  const held = Promise.withResolvers<void>();
  await page.route(/\/assets\/.*\.js$/, async (route) => {
    await held.promise;
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'commit' });
  await expect(page.getByText('Loading…')).toBeVisible();
  await expect(page.getByRole('img', { name: 'Noshwick' })).toBeVisible();
  held.resolve();
  await expectMap(page);
  await expect(page.getByText('Loading…')).toHaveCount(0);
});
