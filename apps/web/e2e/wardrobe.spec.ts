import { expect, type Page } from '@playwright/test';
import { crates, dragMouse, openLevel, swallowNearest } from './level.ts';
import { stop } from './map.ts';
import { EMPTY, readStored, store } from './save.ts';
import { test } from './visit.ts';

const LOOK = { ...EMPTY.avatar.look, hair: 'locs', skin: 'umber', glasses: 'round', outfit: 'knight', colours: 'bronze', held: 'trophy' };
const CHANGED = { ...EMPTY, avatar: { look: LOOK, bought: [] } };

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

test('an Outfit can be tried on first, and is saved only once it is bought', async ({ page }) => {
  await store(page, { ...EMPTY, coins: 250 });
  await page.goto('/#shop');
  await page.getByRole('link', { name: 'Try on Outfits' }).click();
  for (const name of ['Wizard', 'Knight', 'Pirate']) await expect(option(page, 'Outfit', name)).toHaveAccessibleName(name); // oxlint-disable-line no-await-in-loop
  await option(page, 'Outfit', 'Astronaut 300 Coins').check();
  await expect(note(page)).toHaveText('You are trying on Astronaut. You need 50 more Coins to keep it.');
  await expect(page.getByRole('button', { name: 'Buy for 300 Coins' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Save' })).toBeHidden();

  await store(page, { ...EMPTY, coins: 310 });
  await page.goto('/#avatar');
  await option(page, 'Outfit', 'Viking 300 Coins').check();
  await option(page, 'Facial hair', 'Full beard').check();
  await page.getByRole('button', { name: 'Buy for 300 Coins' }).click();
  const dialog = page.getByRole('dialog', { name: 'Buy Viking?' });
  await expect(dialog).toContainText('leaves you with 10');
  await dialog.getByRole('button', { name: 'Not now' }).click();
  expect(await readLook(page)).toEqual(EMPTY.avatar);
  await page.getByRole('button', { name: 'Buy for 300 Coins' }).click();
  await dialog.getByRole('button', { name: 'Buy for 300 Coins' }).click();
  await expect(note(page)).toHaveText('Viking is yours, and your Avatar is saved.');
  await expect.poll(() => readLook(page)).toEqual({ look: { ...EMPTY.avatar.look, outfit: 'viking', colours: 'fjord', beard: 'full' }, bought: ['viking'] });
  await page.reload();
  await expect(option(page, 'Outfit', /^Viking$/)).toBeChecked();

  await option(page, 'Facial hair', 'Moustache').check();
  await expect(note(page)).toHaveText('Shown without its headwear, so that you can see. You haven’t saved your changes.');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(note(page)).toHaveText('Saved.');
});

test('something to hold goes with any Outfit, and so do the colours that all of them share', async ({ page }) => {
  const parts = watchParts(page);
  await store(page, { ...EMPTY, avatar: { ...EMPTY.avatar, bought: ['jester'] } });
  await page.goto('/#avatar');
  await expect(option(page, 'In its hand', 'None')).toBeChecked();
  await option(page, 'In its hand', 'Magnifying glass').check();
  await expect.poll(() => parts.has('held-magnifying-glass')).toBe(true);
  await option(page, 'Outfit', /^Jester$/).check();
  await option(page, 'Outfit colours', 'Galaxy').check();
  await option(page, 'Hair colour', 'Lilac').check();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(note(page)).toHaveText('Saved.');
  await expect.poll(() => readLook(page)).toEqual({ look: { ...EMPTY.avatar.look, outfit: 'jester', colours: 'galaxy', hairColour: 'lilac', held: 'magnifying-glass' }, bought: ['jester'] });
  await page.reload();
  await expect(option(page, 'In its hand', 'Magnifying glass')).toBeChecked();
  await expect(option(page, 'Outfit colours', 'Galaxy')).toBeChecked();
});

test('the editor works with only a keyboard, and the Avatar can be turned with a drag', async ({ page, isMobile, browserName }) => {
  await store(page, EMPTY);
  await page.goto('/#avatar');
  await option(page, 'Body shape', 'Average').focus();
  await page.keyboard.press('ArrowRight');
  await expect(option(page, 'Body shape', 'Slight')).toBeChecked();
  await expect(option(page, 'Body shape', 'Slight')).toBeFocused();
  if (browserName !== 'webkit') {
    // WebKit leaves everything but text fields out of the Tab key's order, as Safari does until that is changed.
    await page.keyboard.press('Tab');
    await expect(option(page, 'Face', 'Average')).toBeFocused();
  }
  const turn = page.getByRole('slider', { name: 'Turn' });
  await turn.press('ArrowRight');
  await expect(turn).toHaveValue('21');
  if (!isMobile) {
    // The options may have moved it out of sight, and WebKit doesn't move back when the slider takes the focus.
    await page.locator('.turnable').scrollIntoViewIfNeeded();
    const box = (await page.locator('.turnable').boundingBox())!;
    await page.mouse.move(box.x + 100, box.y + 80);
    await page.mouse.down();
    await page.mouse.move(box.x + 200, box.y + 80, { steps: 4 });
    await page.mouse.up();
    await expect(turn).toHaveValue('81');
  }
  await page.getByRole('button', { name: 'Show the face' }).click();
  await expect(page.getByRole('button', { name: 'Show all of it' })).toBeVisible();
});

test('the Avatar stands on the Map at the player’s Level, in the look that they saved', async ({ page }) => {
  const parts = watchParts(page);
  await store(page, { ...CHANGED, levels: { 'city/1': { stars: 2, score: 100 } } });
  await page.goto('/#');
  const here = page.getByRole('listitem').filter({ has: page.getByRole('img', { name: 'Your Avatar and Nosh are here' }) });
  await expect(here.getByRole('link', { name: 'Farmyard' })).toBeVisible();
  await expect(picture(page)).toHaveAttribute('data-avatar', 'low', { timeout: 60_000 });
  expect([...parts]).toEqual(expect.arrayContaining(['body', 'hair-locs', 'glasses-round', 'knight', 'held-trophy']));
  expect(parts.has('wizard')).toBe(false);
});

test('the Avatar celebrates a clear in the look that was saved, and that can be skipped', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await store(page, CHANGED);
  const parts = watchParts(page);
  await openLevel(page, crates([[0, -2.5]]));
  await swallowNearest(page);
  const dialog = page.getByRole('dialog', { name: 'Level cleared' });
  await expect(dialog.getByRole('img', { name: 'Your Avatar jumps for joy, and Nosh throws confetti' })).toBeVisible();
  // Nothing has to wait for it.
  await expect(dialog.getByRole('button', { name: 'Play again' })).toBeFocused();
  await expect(picture(page)).toHaveAttribute('data-avatar', 'low', { timeout: 60_000 });
  expect([...parts]).toEqual(expect.arrayContaining(['hair-locs', 'knight']));
  expect(parts.has('wizard')).toBe(false);
  await dialog.getByRole('button', { name: 'Skip' }).click();
  await expect(dialog.getByRole('button', { name: 'Skip' })).toBeHidden();
  await expect(dialog.getByRole('button', { name: 'Play again' })).toBeFocused();
  expect(errors).toEqual([]);
});

test('the Avatar is kind about a failure, and stands still for players who prefer less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await store(page, CHANGED);
  await openLevel(page, crates([[20, 20]], { timeLimit: 2 }));
  await dragMouse(page, 40, 0);
  const dialog = page.getByRole('dialog', { name: 'Time’s up' });
  await expect(dialog.getByRole('img', { name: /ready to try again/ })).toBeVisible({ timeout: 30_000 });
  await expect(picture(page)).toHaveAttribute('data-avatar', 'low', { timeout: 60_000 });
  // There is nothing to skip.
  await expect(dialog.getByRole('button', { name: 'Skip' })).toBeHidden();
});

test('the Map and results work while the detailed Avatar is still on its way', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'medium'));
  // None of these ever arrives.
  let waiting = 0;
  await page.route(/\/(body|hair-[a-z]+|glasses-[a-z-]+|wizard|knight)-medium-[^/]*\.glb/, () => {
    waiting += 1;
  });
  await store(page, CHANGED);
  await page.goto('/#');
  await expect(picture(page)).toHaveAttribute('data-avatar', 'low', { timeout: 60_000 });
  expect(waiting).toBeGreaterThan(0);
  await expect(stop(page, 'City')).toBeVisible();

  await openLevel(page, crates([[0, -2.5]]));
  await swallowNearest(page);
  const dialog = page.getByRole('dialog', { name: 'Level cleared' });
  await expect(dialog.getByRole('button', { name: 'Play again' })).toBeFocused();
  await expect(picture(page)).toHaveAttribute('data-avatar', 'low', { timeout: 60_000 });
  await dialog.getByRole('button', { name: 'Play again' }).click();
  await expect(dialog).toBeHidden();
});

test('the editor and the Map work without the Avatar if it cannot be downloaded', async ({ page }) => {
  await store(page, EMPTY);
  await page.route(/\/(body|hair-[a-z]+|wizard)-(high|medium|low)-[^/]*\.glb/, (route) => route.abort());
  await page.goto('/#avatar');
  await expect(picture(page)).toHaveAttribute('data-avatar', 'missing', { timeout: 60_000 });
  await expect(page.getByText('Your Avatar can’t be shown at the moment. You can still change it.')).toBeVisible();
  await option(page, 'Hairstyle', 'Locs').check();
  await page.getByRole('button', { name: 'Save' }).click();
  await page.getByRole('link', { name: 'Map' }).click();
  await expect(stop(page, 'City')).toBeVisible();
  await expect.poll(async () => (await readLook(page)).look.hair).toBe('locs');
});
