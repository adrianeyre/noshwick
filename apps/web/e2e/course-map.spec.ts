import { expect, type Page } from '@playwright/test';
import { clearCourse } from './courses.ts';
import { course, expectMap, stop } from './map.ts';
import { EMPTY, store } from './save.ts';
import { test } from './drawn-small.ts';

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

async function openMap(page: Page, levels: typeof EMPTY.levels, address = '', last?: string): Promise<void> {
  await store(page, { ...EMPTY, levels });
  if (last) await page.evaluate((id) => localStorage.setItem('noshwick.last-played', id), last);
  await page.goto(`/#${address}`);
  await page.reload();
}

test('the Map starts the next Level with one button, and shows its Course in order', async ({ page }) => {
  await openMap(page, clearCourse(1, 3));
  const start = page.getByRole('region', { name: 'Supermarket' });
  await expect(start).toContainText('Course 1');
  await expect(start.getByRole('link')).toHaveCount(1);
  await expectMap(page, 1);
  await expect(course(page).locator('.count')).toHaveText('3 of 18 Levels cleared. 6 of 54 Stars. Clear 4 more to open Course 2.');
  await expect(course(page).locator('.stop strong')).toHaveText(['City', 'Farmyard', 'School', 'Supermarket', 'Kitchen', 'Bedroom', 'Garden', 'Building site', 'Airport', 'Harbour', 'Sushi bar', 'Arctic', 'Coral reef', 'Beach', 'Ancient Egypt', 'Stone Age camp', 'Robot factory', 'Haunted house']);
  await expect(page.getByRole('link', { name: 'School Cleared, 2 of 3 Stars' })).toBeVisible();
  await expect(stop(page, 'Kitchen')).toContainText('Not cleared yet');
  await expect(page.getByRole('listitem').filter({ has: page.getByRole('img', { name: 'Your Avatar and Nosh are here' }) })).toContainText('Supermarket');
  // The two other ways to play come after the trail.
  const isAfter = await page.evaluate(() => Boolean(document.querySelector('.course')!.compareDocumentPosition(document.querySelector('.modes')!) & Node.DOCUMENT_POSITION_FOLLOWING));
  expect(isAfter).toBe(true);
  await expect(page.getByRole('heading', { name: 'Everyday' })).toHaveCount(0);

  await start.getByRole('link', { name: 'Play Supermarket' }).click();
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 60_000 });
});

test('seven clears open the next Course, and a locked one says what it needs', async ({ page }) => {
  await openMap(page, clearCourse(1, 6), 'course/2');
  await expect(course(page).locator('.needs')).toHaveText('Clear 1 more Level in Course 1 to open this Course.');
  await expect(course(page).locator('a.stop')).toHaveCount(0);
  await expect(stop(page, 'City')).toContainText('Locked');
  await page.goto('/#city/2');
  await expect(page.getByRole('heading', { name: 'This Level is locked' })).toBeVisible();

  await openMap(page, clearCourse(1, 7), 'course/2');
  await expect(course(page).locator('a.stop')).toHaveCount(18);
  // In any order.
  await stop(page, 'Harbour').click();
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 60_000 });
});
