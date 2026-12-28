import { expect, type Locator, type Page } from '@playwright/test';

/** The Course that the Map shows. */
export const course = (page: Page): Locator => page.locator('.course');
/** What stands on the trail for a World, which is a link unless its Level is locked. */
export const stop = (page: Page, world: string): Locator => course(page).locator('.stop').filter({ has: page.getByText(world, { exact: true }) });

export async function expectMap(page: Page, number?: number): Promise<void> {
  await expect(course(page).getByRole('heading', { name: number === undefined ? /Course \d+$/ : new RegExp(`Course ${number}$`) })).toBeVisible();
}
