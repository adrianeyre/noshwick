import { expect, test, type Page } from '@playwright/test';
import { crates, readDetails, swallowNearest, swapLevel, waitUntilDrawn } from './level.ts';
import { clears, EMPTY, store } from './save.ts';

async function openEndless(page: Page, level: object): Promise<void> {
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
  await swapLevel(page, 'city/2', level);
  await store(page, { ...EMPTY, levels: clears('city', 1) });
  await page.goto('/?details');
  await page.getByRole('region', { name: 'Endless' }).getByRole('link', { name: 'Choose a World' }).click();
  await page.getByRole('link', { name: 'City' }).click();
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 60_000 });
  await waitUntilDrawn(page);
}

test.beforeEach(() => test.slow());

test('clearing a Wave adds time and starts the next, and the end shows Score, Wave and personal best', async ({ page }) => {
  // The whole run is played, which without a graphics card takes several times as long as its timer says.
  test.setTimeout(480_000);
  await openEndless(page, crates([[0, -2.5]], { timeLimit: 20 }));
  await expect(page.getByRole('timer')).toHaveText('14');
  await expect(page.getByText('Swallow them all to add time')).toBeVisible();

  await swallowNearest(page);
  await expect(page.locator('.run')).toContainText('Wave 2');
  await expect.poll(async () => Number(await page.getByRole('timer').textContent())).toBeGreaterThan(14);
  await expect.poll(async () => (await readDetails(page)).width).toBe(2);
  await expect(page.getByRole('list', { name: 'Targets left' })).toContainText('Apple crate1');

  // The run then ends by itself, because the timer no longer waits.
  const dialog = page.getByRole('dialog', { name: 'Time’s up' });
  await expect(dialog).toBeVisible({ timeout: 300_000 });
  await expect(dialog).toContainText(/Score[1-9][\d,]*/);
  await expect(dialog).toContainText(/Wave reached[2-9]/);
  await expect(dialog).toContainText(/Personal best[1-9][\d,]*/);
  await expect(dialog).toContainText('New personal best!');
  await expect(dialog).not.toContainText('Coin');
  await expect(dialog.getByRole('img', { name: 'Your Avatar jumps for joy beside Nosh' })).toBeVisible();
  const score = /Score([\d,]+?)Wave/.exec((await dialog.textContent())!)![1]!;

  await dialog.getByRole('link', { name: 'Back to the Map' }).click();
  await page.goto('/#endless');
  await page.reload();
  await expect(page.getByRole('link', { name: 'City' })).toContainText(`Best ${score}, Wave`);
  await expect(page.getByText('0 Coins', { exact: true })).toBeVisible();
});

test('a World opens in Endless when its first Level is cleared', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
  await store(page, { ...EMPTY, levels: clears('city', 5) });
  await page.goto('/#endless');
  await expect(page.getByRole('link', { name: 'City' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Farmyard' })).toBeHidden();
  await expect(page.getByText('Clear Level 1 in Farmyard to open it.')).toBeVisible();
  await page.goto('/#endless/farmyard');
  await expect(page.getByRole('heading', { name: 'Endless in Farmyard is locked' })).toBeVisible();

  await store(page, { ...EMPTY, levels: { ...clears('city', 1), ...clears('farmyard', 1) } });
  await page.goto('/#endless');
  await expect(page.getByRole('link', { name: 'Farmyard' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'School' })).toBeHidden();
  await page.getByRole('link', { name: 'Farmyard' }).click();
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 60_000 });
});
