import type { Browser, Page } from '@playwright/test';
import { type AvatarLook, BEARDS, coloursFor, DEFAULT_LOOK, FACES, GLASSES, HAIR, HAIR_COLOUR_NAMES, HEARING, HELD, OUTFIT_NAMES, SHAPES, SHARED_COLOURS } from '../src/avatar/appearance.ts';
import { crates, swallowNearest, swapLevel, waitUntilDrawn } from '../e2e/level.ts';
import { clearCourse } from '../e2e/courses.ts';
import { EMPTY, store } from '../e2e/save.ts';
import { base, DESKTOP, PHONE, type Picture, saveSheet, SIDES } from './pictures.ts';
import { rows, take, type View } from './take.ts';

const DETAILS = ['high', 'medium', 'low'] as const;
/** The options that make something to wear, without the one that doesn't. */
const worn = <Name extends string>(names: readonly Name[]) => names.filter((name) => name !== 'none' && name !== 'bald');
const some = <Item>(items: readonly Item[], index: number): Item => items[index % items.length]!;

/** Every hairstyle from all sides, and in each level of detail. */
export async function photographHair(browser: Browser, folder: string): Promise<void> {
  const views = worn(HAIR).flatMap((hair, index) => {
    const view = { outfit: 'none', hair, skin: index + 1, 'hair-colour': some([1, 2, 3, 4], index), zoom: 2.3 };
    return [
      ...Object.entries(SIDES).map(([side, turn]) => [`${hair}: ${side.toLowerCase()}`, { ...view, turn }] as const),
      [`${hair}: above`, { ...view, tilt: 70, zoom: 2 }] as const,
      ...DETAILS.map((detail) => [`${hair}: ${detail} detail`, { ...view, detail, turn: 30 }] as const),
    ];
  });
  await saveSheet(browser, `${folder}/hair.jpg`, rows(await take(browser, views), 8), 260);
}

/** Every hairstyle under every Outfit's headwear, from the front and from behind. */
export async function photographHeadwear(browser: Browser, folder: string): Promise<void> {
  const views = worn(HAIR).flatMap((hair) =>
    OUTFIT_NAMES.flatMap((outfit) => [25, 205].map((turn) => [`${hair}, ${outfit}`, { hair, outfit, turn, zoom: 2, 'hair-colour': 'golden brown' }] as const)),
  );
  await saveSheet(browser, `${folder}/headwear.jpg`, rows(await take(browser, views), OUTFIT_NAMES.length), 220);
}

/** Facial hair, glasses and hearing aids. */
export async function photographFaceWear(browser: Browser, folder: string): Promise<void> {
  const items = [
    ...worn(BEARDS).map((beard) => [beard, { beard }] as const),
    ...worn(GLASSES).map((glasses) => [`${glasses} glasses`, { glasses }] as const),
    ...worn(HEARING).map((hearing) => [hearing === 'aid' ? 'hearing aid' : 'cochlear implant', { hearing, 'hearing-colour': 'blue' }] as const),
  ];
  const views = items.flatMap(([name, wears], index) => {
    const view: View = { outfit: 'none', hair: 'buzz', skin: index + 1, 'hair-colour': some([1, 2, 3], index), zoom: 3.2, ...wears };
    return [
      ...Object.entries({ front: 0, 'half left': 45, left: 90, back: 150 }).map(([side, turn]) => [`${name}: ${side}`, { ...view, turn }] as const),
      [`${name}: broad face`, { ...view, face: 'broad', shape: 'round', turn: 25 }] as const,
      ...DETAILS.map((detail) => [`${name}: ${detail} detail`, { ...view, detail, turn: 60 }] as const),
    ];
  });
  await saveSheet(browser, `${folder}/face-wear.jpg`, rows(await take(browser, views), 8), 260);
}

/** Every hair colour, on hair and a beard. */
export async function photographHairColours(browser: Browser, folder: string): Promise<void> {
  const views = HAIR_COLOUR_NAMES.map((colour, index) => [colour, { outfit: 'none', hair: some(['waves', 'curls', 'bob', 'locs'], index), beard: index % 3 ? 'none' : 'short', skin: (index * 3) % 10 + 1, 'hair-colour': colour, turn: 20, zoom: 2.3 }] as const);
  await saveSheet(browser, `${folder}/hair-colours.jpg`, rows(await take(browser, views), 7), 300);
}

/** Every Outfit in the colours that all of them share. */
export async function photographColours(browser: Browser, folder: string): Promise<void> {
  const views = OUTFIT_NAMES.flatMap((outfit) => SHARED_COLOURS.map(({ name }, index) => [`${outfit}, ${name}`, { outfit, colours: name, turn: 20, skin: index + 1 }] as const));
  await saveSheet(browser, `${folder}/colours.jpg`, rows(await take(browser, views), SHARED_COLOURS.length), 260);
}

/** Everything that can be held: from the front and side, while it moves, and in the lowest level of detail. */
export async function photographHeld(browser: Browser, folder: string): Promise<void> {
  const views = worn(HELD).flatMap((held, index) => {
    const view = { held, outfit: some(OUTFIT_NAMES, index), skin: index % 10 + 1 };
    return [
      [held, { ...view, turn: 15, zoom: 1.2 }] as const,
      [`${held}: side`, { ...view, turn: 80 }] as const,
      [`${held}: celebrate`, { ...view, motion: 'celebrate', time: 0.28, turn: 25 }] as const,
      [`${held}: low detail`, { ...view, detail: 'low', turn: -30 }] as const,
    ];
  });
  await saveSheet(browser, `${folder}/held.jpg`, rows(await take(browser, views), 12), 260);
}

/** Six Avatars in every Outfit, which between them have nearly every option of Appearance. */
export async function photographVaried(browser: Browser, folder: string): Promise<void> {
  const each = 6;
  const views = OUTFIT_NAMES.flatMap((outfit, row) =>
    Array.from({ length: each }, (_, column) => {
      const index = row * each + column;
      const colours = some(coloursFor(outfit), column * 5 + row).name;
      const view = {
        outfit, colours, turn: some([20, -25, 35, -15, 160, 5], column),
        shape: some(SHAPES, index), face: some(FACES, index), hair: some(HAIR, index), skin: (index * 3) % 10 + 1, 'hair-colour': (index * 7) % HAIR_COLOUR_NAMES.length + 1, eyes: index % 6 + 1,
        beard: some(BEARDS, index * 2 + row), glasses: some(GLASSES, index + row), 'glasses-colour': index % 8 + 1, hearing: some(HEARING, index), 'hearing-colour': (index + 3) % 8 + 1, held: some(HELD, index),
        ...(column % 3 === 2 && { headwear: 'off' }),
      };
      return [`${outfit}, ${view.shape}, ${view.hair}`, view] as const;
    }),
  );
  await saveSheet(browser, `${folder}/varied.jpg`, rows(await take(browser, views), each), 440);
}

const LOOK: AvatarLook = { ...DEFAULT_LOOK, hair: 'locs', hairColour: 'black', skin: 'umber', beard: 'short', glasses: 'round', outfit: 'pirate', colours: 'emerald' };
const SAVE = { ...EMPTY, levels: clearCourse(1, 2), coins: 340, avatar: { look: LOOK, bought: [] } };
const DEVICES = [['a desktop', { viewport: DESKTOP }], ['a phone', { viewport: PHONE, isMobile: true, hasTouch: true }]] as const;

/** Waits for the detailed Avatar. */
async function wait(page: Page, more = 1200): Promise<void> {
  await page.locator('.avatar-spot').and(page.locator('[data-avatar=high], [data-avatar=medium]')).waitFor({ timeout: 60_000 });
  await page.waitForTimeout(more);
}

export async function photographPages(browser: Browser, path: string, visit: (page: Page, shoot: (label: string) => Promise<void>) => Promise<void>): Promise<void> {
  const pictures = await Promise.all(
    DEVICES.map(async ([where, options]) => {
      const taken: Picture[] = [];
      const context = await browser.newContext({ ...options, baseURL: base, deviceScaleFactor: 2 });
      const page = await context.newPage();
      await visit(page, async (label) => {
        taken.push({ label: `${label} on ${where}`, data: (await page.screenshot({ type: 'jpeg', quality: 92 })).toString('base64') });
      });
      await context.close();
      return taken;
    }),
  );
  await saveSheet(browser, path, pictures, 520);
}

/** The Avatar editor, from its face to an Outfit that is only tried on. */
export async function photographEditor(browser: Browser, folder: string): Promise<void> {
  await photographPages(browser, `${folder}/editor.jpg`, async (page, shoot) => {
    await store(page, SAVE);
    await page.goto('/#avatar');
    await wait(page);
    await shoot('Appearance');
    await page.getByRole('radio', { name: 'Afro' }).check();
    await wait(page, 2500);
    await shoot('Hairstyles');
    await page.getByRole('radio', { name: /^Viking/ }).check();
    await wait(page, 3000);
    await shoot('Trying on an Outfit');
    await page.getByRole('radio', { name: 'Trident' }).check();
    await wait(page, 2500);
    await shoot('Something to hold');
  });
}

/** Opens the next Level on the Map swapped for a very small one. */
async function openInstead(page: Page, level: object): Promise<void> {
  await swapLevel(page, 'school/1', level);
  await page.goto('/?details#school/1');
  await waitUntilDrawn(page);
  await page.addStyleTag({ content: '.details { opacity: 0 }' });
}

/** The Map, and the results of a clear, of 3 Stars and of a failure. */
export async function photographScreens(browser: Browser, folder: string): Promise<void> {
  await photographPages(browser, `${folder}/screens.jpg`, async (page, shoot) => {
    await store(page, SAVE);
    await page.goto('/#');
    await wait(page);
    await shoot('The Map');
    await openInstead(page, crates([[0, -2.5]]));
    await swallowNearest(page);
    await wait(page, 1500);
    await shoot('3 Stars');
    await page.unrouteAll();
    // Time runs out before anything can be reached.
    await page.goto('/#');
    await openInstead(page, crates([[20, 20]], { timeLimit: 2 }));
    await page.keyboard.press('ArrowUp', { delay: 400 });
    await page.getByRole('dialog', { name: 'Time’s up' }).waitFor({ timeout: 30_000 });
    await wait(page, 700);
    await shoot('A failure');
  });
}

const scrollTo = (page: Page, name: string) => page.getByRole('region', { name }).evaluate((part) => part.scrollIntoView({ block: 'start' }));

/** The Map without a connection, with what was fetched ahead, and downloading everything in Settings. */
export async function photographOffline(browser: Browser, folder: string): Promise<void> {
  await photographPages(browser, `${folder}/offline.jpg`, async (page, shoot) => {
    await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'medium'));
    await store(page, { ...SAVE, levels: { ...clearCourse(1, 8), ...clearCourse(2, 3) } });
    await page.goto('/#');
    await wait(page);
    await page.waitForFunction(() => localStorage.getItem('noshwick.downloaded')?.includes('"kitchen/2"'), undefined, { timeout: 120_000 });
    await page.context().setOffline(true);
    await shoot('The Map');
    await scrollTo(page, 'Course 2');
    await shoot('Its Course');
  });
  await photographPages(browser, `${folder}/downloads.jpg`, async (page, shoot) => {
    await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'medium'));
    let files = 0;
    // Most of them never arrive, so that there is time for the picture.
    await page.route(/\.glb$/, (route) => ((files += 1) > 300 ? undefined : route.continue()));
    await page.goto('/#settings');
    const card = page.getByRole('region', { name: 'Play without the internet' });
    const start = card.getByRole('button', { name: 'Download everything' });
    await start.waitFor();
    await scrollTo(page, 'Play without the internet');
    await shoot('Before');
    await start.click();
    await card.getByRole('progressbar').waitFor();
    await page.waitForTimeout(8000);
    await shoot('Meanwhile');
  });
}
