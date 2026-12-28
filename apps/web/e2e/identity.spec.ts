import { devices, expect, test } from '@playwright/test';
import { SCREENS } from '../src/screens/address.ts';
import { crates, openLevel } from './level.ts';
import { clears, EMPTY, store } from './save.ts';

const { defaultBrowserType: _, isMobile: __, ...phone } = devices['iPhone 12'];
const PLACES = [['a phone', phone], ['a desktop', { viewport: { width: 1280, height: 800 } }]] as const;

/** The first of a list of typefaces, without quotes. */
const nameOf = (family: string) => family.split(',')[0]!.replaceAll(/["']/g, '');

for (const [where, options] of PLACES) {
  test.describe(`on ${where}`, () => {
    test.use(options);

    // The pictures are in the report, for whoever wants to see that all of them belong together.
    test('every main screen shows the logo and the typefaces of the game', async ({ page }, info) => {
      test.slow();
      await store(page, { ...EMPTY, levels: clears('city', 4), coins: 260 });
      for (const id of SCREENS) {
        /* oxlint-disable no-await-in-loop -- there is only one page */
        await page.goto(`/#${id}`);
        const logo = page.getByRole('banner').getByRole('img', { name: 'Noshwick' });
        await expect(logo).toBeVisible();
        await expect.poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
        await expect(page.locator('main .message')).toHaveCount(0);
        const typefaces = await page.evaluate(async () => {
          const faces = await document.fonts.ready;
          return {
            loaded: [...faces].filter(({ status }) => status === 'loaded').map(({ family }) => family),
            headings: [...document.querySelectorAll('main h1, main h2, main h3')].map((heading) => getComputedStyle(heading).fontFamily),
            words: getComputedStyle(document.querySelector('nav a')!).fontFamily,
          };
        });
        expect(typefaces.loaded.map(nameOf).toSorted()).toEqual(['Caprasimo', 'Figtree']);
        expect([...new Set(typefaces.headings.map(nameOf))]).toEqual(['Caprasimo']);
        expect(nameOf(typefaces.words)).toBe('Figtree');
        await info.attach(`${id || 'map'} on ${where}`, { body: await page.screenshot(), contentType: 'image/png' });
        /* oxlint-enable no-await-in-loop */
      }
      await openLevel(page, crates([[0, -4]]));
      await info.attach(`a Level on ${where}`, { body: await page.screenshot(), contentType: 'image/png' });
    });
  });
}

test('the browser is given the icon and the colour of the game', async ({ page, request }) => {
  await page.goto('/');
  for (const icon of await page.locator('link[rel*=icon]').all()) {
    // oxlint-disable-next-line no-await-in-loop
    expect((await request.get((await icon.getAttribute('href'))!)).ok()).toBe(true);
  }
  await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', '#d9ecd9');
});
