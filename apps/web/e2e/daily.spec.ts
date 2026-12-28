import { chooseChallenge } from '@noshwick/levels/daily';
import { packLevels } from '@noshwick/levels/pack';
import { expect, test, type Page } from '@playwright/test';
import { crates } from './level.ts';

const DATE = '2026-12-24';
const NEXT = '2026-12-25';

const titleOf = (date: string) => chooseChallenge(date).level.split('/')[0]!.replaceAll('-', ' ').replace(/^./, (first) => first.toUpperCase());
const linkOf = (page: Page, date: string) => page.getByRole('region', { name: 'Daily Challenge' }).getByRole('link', { name: titleOf(date) });

/** Opens the Map at noon on a date, with the smallest files. Every Level is open, so that the test can visit any World. */
async function openOn(page: Page, date: string): Promise<void> {
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
  await page.clock.setFixedTime(new Date(`${date}T12:00:00`));
  await page.goto('/?unlocked');
}

test.beforeEach(() => test.slow());

test('today’s challenge can be played and cleared offline, and earns its Coins once', async ({ page, context }) => {
  const { level, changes } = chooseChallenge(DATE);
  // Its own Targets, in a Level that is cleared as soon as it opens.
  const kinds = changes?.targets ?? ['apple crate'];
  const json = crates([[0, 0]]);
  const crate = json.objects['apple crate'];
  const easy = { ...json, targets: kinds, objects: Object.fromEntries(kinds.map((kind) => [kind, crate])), layout: { ...json.layout, placements: kinds.map((kind, index) => ({ kind, x: 0, z: 0, raised: index * 1.1 })) } };
  await openOn(page, DATE);
  await expect(page.getByText('First clear: 20 Coins')).toBeVisible();
  // The Level that it plays, which brings what it draws to the device.
  await page.goto(`/?unlocked#${level}`);
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 60_000 });
  const [world, name] = level.split('/') as [string, string];
  await page.evaluate(
    async ([of, pack]) => {
      const cache = await caches.open('noshwick-worlds');
      const held = (await cache.keys()).find(({ url }) => url.includes(`/assets/${of}-`) && url.endsWith('.levels'));
      await cache.put(held!, new Response(Uint8Array.from(pack)));
    },
    [world, [...packLevels({ [name]: easy })]] as const,
  );
  await page.goto('/?unlocked#');

  await context.setOffline(true);
  await linkOf(page, DATE).click();
  const dialog = page.getByRole('dialog', { name: 'Level cleared' });
  await expect(dialog).toBeVisible({ timeout: 60_000 });
  await expect(dialog).toContainText('Today’s first clear+20 Coins');
  await expect(dialog).toContainText(/Best today\d+/);
  await dialog.getByRole('button', { name: 'Play again' }).click();
  await expect(dialog).toContainText('You already have today’s Coins', { timeout: 60_000 });
  await dialog.getByRole('link', { name: 'Back to the Map' }).click();
  await expect(page.getByText('20 Coins', { exact: true })).toBeVisible();
  await expect(page.getByText('Best today:')).toBeVisible();

  // The next day, still offline and without reloading.
  await page.clock.setFixedTime(new Date(`${NEXT}T00:00:30`));
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(linkOf(page, NEXT)).toBeVisible();
  await expect(page.getByText('First clear: 20 Coins')).toBeVisible();
  await expect(page.getByText('20 Coins', { exact: true })).toBeVisible();
});

test('players in different time zones have the same challenge on the same date', async ({ browser }) => {
  const names = await Promise.all(
    ['Pacific/Kiritimati', 'Europe/London', 'Pacific/Pago_Pago'].map(async (timezoneId) => {
      const context = await browser.newContext({ timezoneId });
      const page = await context.newPage();
      // Noon on the date, wherever this browser says it is.
      await page.clock.setFixedTime(new Date('2026-12-24T12:00:00Z'));
      await page.goto('/');
      const shift = await page.evaluate((date) => new Date(`${date}T12:00:00`).getTime(), DATE);
      await page.clock.setFixedTime(shift);
      await page.reload();
      const name = await page.getByRole('region', { name: 'Daily Challenge' }).getByRole('link').textContent();
      await context.close();
      return name;
    }),
  );

  expect(names).toEqual(Array.from({ length: 3 }, () => `Play today’s: ${titleOf(DATE)}`));
});
