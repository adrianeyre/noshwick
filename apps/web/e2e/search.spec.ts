import { expect, type Page } from '@playwright/test';
import { test } from './drawn-small.ts';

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
