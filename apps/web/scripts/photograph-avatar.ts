import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium, type Browser, devices } from '@playwright/test';
import finale from '../../../packages/levels/worlds/farmyard/10.json' with { type: 'json' };
import { swapLevel } from '../e2e/level.ts';
import { type OutfitName, OUTFIT_NAMES, OUTFITS, SHAPES, FACES } from '../src/avatar/appearance.ts';
import { type Motion, MOTIONS } from '../src/avatar/motions.ts';
import { base, DESKTOP, PHONE, type Picture, saveSheet, SIDES } from './pictures.ts';
import { photographColours, photographEditor, photographFaceWear, photographHair, photographHairColours, photographHeadwear, photographHeld, photographOffline, photographScreens, photographVaried } from './photograph-look.ts';
import { rows, take } from './take.ts';

const USAGE = `Usage: pnpm avatar:photograph <folder> [<sheet>...]

Makes the pictures that a pull request about the Avatar must show. The sheets are "body", "hair", "headwear",
"face-wear", "hair-colours", "colours" (those that every Outfit shares), "held" (everything that can be held),
"varied" (different Avatars in every Outfit), "editor", "screens" (the Map and results), "offline"
(the Map without a connection, and Settings), "play" (the first and last Tier of a
Level), and for each Outfit "<outfit>" and "<outfit>-animations". Without a sheet, makes all of them. Start the app first with pnpm dev, or
set BASE_URL to where it is running.`;

/** The Reference Set that everything must look right beside. */
const REFERENCE_SET = 'hay bale,apple crate,water tank,apple tree,tractor';
/** The moment that shows the most of each animation, in seconds. */
const MOMENTS: Readonly<Record<Motion, readonly [number, number]>> = {
  idle: [2.2, 6.5], hover: [0.7, 2], happy: [0.3, 0.75], surprised: [0.2, 1], celebrate: [0.28, 1.05], disappointed: [1.4, 2.4],
};

async function photographBody(browser: Browser, folder: string): Promise<void> {
  const plain = { outfit: 'none' };
  const sides = Object.entries(SIDES).map(([label, turn]) => [label, { ...plain, turn }] as const);
  const shapes = SHAPES.map((shape, index) => [`Body shape: ${shape}`, { ...plain, shape, skin: index + 1, 'hair-colour': index + 1, hair: index % 2 ? 'curls' : 'swept' }] as const);
  const faces = FACES.map((face, index) => [`Face: ${face}`, { ...plain, face, zoom: 3, skin: index * 2 + 2, hair: index % 2 ? 'curls' : 'swept', eyes: index + 1 }] as const);
  const details = (['high', 'medium', 'low'] as const).map((detail) => [`Detail: ${detail}`, { ...plain, detail, turn: 30 }] as const);
  const expressions = (['happy', 'surprised', 'celebrate', 'disappointed'] as const).map((motion) => [`Expression: ${motion}`, { ...plain, motion, zoom: 3, time: MOMENTS[motion][0] }] as const);
  const pictures = await take(browser, [...sides, ['Above', { ...plain, tilt: 89 }], ...shapes, ...faces, ...expressions, ...details]);
  const [first, second, third] = [pictures.slice(0, 5), pictures.slice(5, 10), pictures.slice(10)];
  await saveSheet(browser, `${folder}/body.jpg`, [first, second, ...rows(third, 5)], 440);
}

async function photographOutfit(browser: Browser, folder: string, outfit: OutfitName): Promise<void> {
  const sides = Object.entries(SIDES).map(([label, turn]) => [label, { outfit, turn }] as const);
  const colours = OUTFITS[outfit].map(({ name }, index) => [`Colours: ${name}`, { outfit, colours: name, turn: 20, skin: index + 1 }] as const);
  const details = (['high', 'medium', 'low'] as const).map((detail) => [`Detail: ${detail}`, { outfit, detail, turn: 30 }] as const);
  const bare = [0, 1].map((back) => [back ? 'Without headwear, from behind' : 'Without headwear', { outfit, headwear: 'off', turn: back * 180, hair: 'curls', zoom: 1.6 }] as const);
  const pictures = await take(browser, [...sides, ['Above', { outfit, tilt: 89 }], ...colours, ...bare.slice(0, 1), ...bare.slice(1), ...details]);
  const closest = await take(browser, [
    ['Closest view on a desktop', { outfit, tilt: 8, zoom: 1.7, turn: 15 }, DESKTOP],
    ['Closest view on a phone', { outfit, tilt: 8, zoom: 1.7, turn: 15 }, PHONE],
    ['Beside the Reference Set', { outfit, beside: REFERENCE_SET, tilt: 20, zoom: 0.3 }, DESKTOP],
  ]);
  await saveSheet(browser, `${folder}/${outfit}.jpg`, [...rows(pictures, 5), closest], 440);
}

async function photographAnimations(browser: Browser, folder: string, outfit: OutfitName): Promise<void> {
  const views = MOTIONS.flatMap((motion) =>
    (['slight', 'average', 'round'] as const).flatMap((shape) =>
      MOMENTS[motion].map((time, index) => [`${motion}, ${shape}, ${time} s`, { outfit, motion, shape, time, turn: index ? 215 : 25 }] as const),
    ),
  );
  await saveSheet(browser, `${folder}/${outfit}-animations.jpg`, rows(await take(browser, views), 6), 400);
}

/** The Farmyard's Finale, with so little to swallow for each Tier that one bucket is enough for all of them. */
/* oxlint-disable no-await-in-loop -- it is played a step at a time */
async function photographPlay(browser: Browser, folder: string): Promise<void> {
  // Every Outfit is on a desktop in one row and on a phone in another.
  const sheet: Picture[][] = [];
  for (const [index, outfit] of OUTFIT_NAMES.entries()) sheet.push(await photographTiers(browser, outfit, OUTFIT_NAMES[(index + 1) % OUTFIT_NAMES.length]!));
  await saveSheet(browser, `${folder}/play.jpg`, sheet, 560);
}

async function photographTiers(browser: Browser, onDesktop: OutfitName, onPhone: OutfitName): Promise<Picture[]> {
  const pictures = await Promise.all(
    ([['a desktop', onDesktop, { viewport: DESKTOP }], ['a phone', onPhone, devices['iPhone 12']]] as const).map(async ([where, outfit, options]) => {
      const page = await browser.newPage(options);
      await swapLevel(page, 'farmyard/10', { ...finale, tierMass: finale.tierMass.map(() => 0.02) });
      await page.goto(`${base}/?unlocked&outfit=${outfit}#farmyard/10`);
      await page.locator('[data-avatar=drawn]').waitFor({ timeout: 60_000 });
      await page.waitForLoadState('networkidle');
      const photographNow = async (label: string) => {
        // The camera and the Avatar take a moment to settle, and more models may be on their way.
        await page.waitForTimeout(5000);
        return { label, data: (await page.screenshot({ type: 'jpeg', quality: 92 })).toString('base64') };
      };
      const centre = DESKTOP.height / 2;
      const steer = async (x: number, y: number) => {
        await page.mouse.move(200, centre);
        await page.mouse.down();
        await page.mouse.move(200 + x, centre + y, { steps: 4 });
        await page.mouse.up();
      };
      // The camera shows the Barn until the hole first moves.
      await steer(0, -6);
      const first = await photographNow(`${outfit}: first Tier on ${where}`);
      const last = page.getByText('Tier 6 of 6');
      for (let step = 0; step < 30 && !(await last.isVisible()); step += 1) {
        await steer(-8, -4);
        await page.waitForTimeout(300);
      }
      await last.waitFor();
      return [first, await photographNow(`${outfit}: last Tier on ${where}`)];
    }),
  );
  return pictures.flat();
}
/* oxlint-enable no-await-in-loop */

const [target, ...chosen] = process.argv.slice(2);
const sheets = new Map([
  ['body', photographBody],
  ['hair', photographHair],
  ['headwear', photographHeadwear],
  ['face-wear', photographFaceWear],
  ['hair-colours', photographHairColours],
  ['colours', photographColours],
  ['held', photographHeld],
  ['varied', photographVaried],
  ['editor', photographEditor],
  ['screens', photographScreens],
  ['offline', photographOffline],
  ['play', photographPlay],
  ...OUTFIT_NAMES.flatMap((outfit) => [
    [outfit, (browser: Browser, folder: string) => photographOutfit(browser, folder, outfit)] as const,
    [`${outfit}-animations`, (browser: Browser, folder: string) => photographAnimations(browser, folder, outfit)] as const,
  ]),
]);
if (target === undefined || target.startsWith('-') || chosen.some((name) => !sheets.has(name))) {
  console.error(USAGE);
  process.exitCode = 1;
} else {
  // pnpm runs scripts in their package, but the path is relative to where the command was typed.
  const folder = resolve(process.env['INIT_CWD'] ?? '.', target);
  mkdirSync(folder, { recursive: true });
  const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    for (const [name, make] of sheets) {
      // oxlint-disable-next-line no-await-in-loop -- one browser can't draw everything at once
      if (chosen.length === 0 || chosen.includes(name)) await make(browser, folder);
    }
  } finally {
    await browser.close();
  }
}
