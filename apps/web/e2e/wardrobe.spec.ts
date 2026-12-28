import { expect, type Page } from '@playwright/test';
import { EMPTY, readStored, store } from './save.ts';
import { test } from './visit.ts';

/** The name of a part of the Avatar in the address of one of its files. */
const PART = /\/((?:body|wizard|knight|pirate|astronaut|viking|ninja|explorer|chef|superhero|robot|dinosaur|jester|firefighter|detective)|(?:hair|beard|glasses|hearing|held)-[a-z-]+?)-(?:high|medium|low)-[^/]*\.glb$/;

const picture = (page: Page) => page.locator('.avatar-spot');
const option = (page: Page, group: string, name: string | RegExp) => page.getByRole('group', { name: group, exact: true }).getByRole('radio', { name });
/** What the editor says about the changes. The app has another status, for achievements. */
const note = (page: Page) => page.locator('.offer').getByRole('status');
const readLook = async (page: Page) => ((await readStored(page))['progress'] as typeof EMPTY).avatar;

/** Follows which parts of the Avatar the page downloads. */
function watchParts(page: Page): Set<string> {
  const parts = new Set<string>();
  page.on('request', (request) => {
    const name = PART.exec(new URL(request.url()).pathname)?.[1];
    if (name) parts.add(name);
  });
  return parts;
}

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

test('an Avatar can be changed, saved and seen again after reloading', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const parts = watchParts(page);
  await store(page, EMPTY);
  await page.getByRole('link', { name: 'Avatar' }).click();
  await expect(page.getByRole('heading', { name: 'Avatar', level: 1 })).toBeFocused();
  await expect(picture(page)).toHaveAttribute('data-avatar', 'low', { timeout: 60_000 });
  const save = page.getByRole('button', { name: 'Save' });
  await expect(save).toBeDisabled();

  await option(page, 'Hairstyle', 'Puffs').check();
  await expect.poll(() => parts.has('hair-puffs')).toBe(true);
  await expect(note(page)).toContainText('Shown without its headwear');
  await option(page, 'Hair colour', 'Red').check();
  await option(page, 'Skin tone', 'Ebony').check();
  await option(page, 'Outfit', 'Knight').check();
  await option(page, 'Outfit colours', 'Crimson').check();
  await page.getByRole('checkbox', { name: 'Wear the helmet' }).uncheck();
  await option(page, 'Hearing aids', 'Cochlear implant').check();
  await option(page, 'Which ears', 'Left ear').check();
  await expect(note(page)).toContainText('You haven’t saved your changes.');
  // Looking elsewhere keeps them, but nothing is stored yet.
  await page.getByRole('link', { name: 'Album' }).click();
  await page.getByRole('link', { name: 'Avatar' }).click();
  await expect(option(page, 'Hairstyle', 'Puffs')).toBeChecked();
  expect(await readLook(page)).toEqual(EMPTY.avatar);

  await save.click();
  await expect(note(page)).toHaveText('Saved.');
  const look = { ...EMPTY.avatar.look, hair: 'puffs', hairColour: 'red', skin: 'ebony', outfit: 'knight', colours: 'crimson', headwear: false, hearing: 'implant', ears: 'left' };
  await expect.poll(() => readLook(page)).toEqual({ look, bought: [] });
  await page.reload();
  await expect(option(page, 'Hairstyle', 'Puffs')).toBeChecked();
  await expect(option(page, 'Outfit colours', 'Crimson')).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Wear the helmet' })).not.toBeChecked();
  await expect(picture(page)).toHaveAttribute('data-avatar', 'low', { timeout: 60_000 });

  // Undoing goes back to what was saved.
  await option(page, 'Hairstyle', 'Bald').check();
  await page.getByRole('button', { name: 'Undo changes' }).click();
  await expect(option(page, 'Hairstyle', 'Puffs')).toBeChecked();
  await expect(save).toBeDisabled();
  expect(errors).toEqual([]);
});
