import { expect, type Page, test } from '@playwright/test';
import { expectMap } from './map.ts';

const HOME = 'https://noshwick.adrianeyre.co.uk/';

/** What a meta tag says. Search engines and social media read these without running the game. */
const read = (page: Page, name: string) => page.locator(`meta[name="${name}"], meta[property="${name}"]`).getAttribute('content');

test('a link to the game shows its title, a description and a picture', async ({ page, request }) => {
  await page.route(/\.js$/, (route) => route.abort());
  await page.goto('/');
  const title = await page.title();
  const description = await read(page, 'description');
  expect(title.length).toBeLessThanOrEqual(60);
  expect(description!.length).toBeLessThanOrEqual(160);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', HOME);
  /* oxlint-disable no-await-in-loop -- there is only one page */
  for (const site of ['og', 'twitter']) {
    expect(await read(page, `${site}:title`)).toBe(title);
    expect(await read(page, `${site}:description`)).toBe(description);
    expect(await read(page, `${site}:image`)).toBe(`${HOME}social-card.jpg`);
    expect(await read(page, `${site}:image:alt`)).toBeTruthy();
  }
  /* oxlint-enable no-await-in-loop */
  expect(await read(page, 'og:url')).toBe(HOME);
  expect(await read(page, 'twitter:card')).toBe('summary_large_image');

  const picture = await request.get('/social-card.jpg');
  expect(picture.headers()['content-type']).toBe('image/jpeg');
  // WhatsApp leaves out larger ones.
  expect((await picture.body()).length).toBeLessThan(300_000);
  const size = await page.evaluate(async () => {
    const image = new Image();
    image.src = '/social-card.jpg';
    await image.decode();
    return [image.naturalWidth, image.naturalHeight].map(String);
  });
  expect(size).toEqual([await read(page, 'og:image:width'), await read(page, 'og:image:height')]);
});

test('the title stays the same once the game has started', async ({ page }) => {
  const written = /<title>(.*)<\/title>/.exec(await (await page.request.get('/')).text())![1]!;
  await page.goto('/');
  await expectMap(page);
  await expect(page).toHaveTitle(written);
});

test('search engines are told what the game is and where to find it', async ({ page, request }) => {
  await page.goto('/');
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  const game = data['@graph'].find(({ '@type': type }: { '@type': string | string[] }) => type.includes('VideoGame'));
  expect(game).toMatchObject({ name: 'Noshwick', url: HOME, isAccessibleForFree: true, offers: { price: '0' } });
  for (const address of [...game.image, ...game.screenshot]) {
    // oxlint-disable-next-line no-await-in-loop
    expect((await request.get(new URL(address).pathname)).ok(), address).toBe(true);
  }
  expect(await (await request.get('/robots.txt')).text()).toContain(`Sitemap: ${HOME}sitemap.xml`);
  expect(await (await request.get('/sitemap.xml')).text()).toContain(`<loc>${HOME}</loc>`);
});
