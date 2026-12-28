import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { COSMETICS } from '../src/cosmetics/catalogue.ts';
import { photograph, type Picture, saveSheet } from './pictures.ts';
import { rows } from './take.ts';

const USAGE = `Usage: pnpm nosh:photograph <folder>

Makes the pictures that a pull request about Nosh must show: "moods.jpg", every reaction from its start to its end and as
a pose with reduced motion, and "wear.jpg", Nosh at every size, on every ground and with every Cosmetic. Start the app
first with pnpm dev, or set BASE_URL to where it is running.`;

const SIZE = { width: 440, height: 340 };
/** The moments that show the most of each reaction, in seconds. */
const MOMENTS = {
  idle: [2.5, 4.55, 7.6], swallow: [0.08, 0.16, 0.27], lick: [0.2, 0.42, 0.65], combo: [0.25, 0.45, 0.65], grow: [0.25, 0.5, 1.15],
  shrink: [0.06, 0.25, 1.5], miss: [0.22, 0.6, 0.8], clear: [0.3, 0.7, 1.2], fail: [0.2, 1, 3],
} as const;
/** Half the width of the hole at the first Tier of a Level, and at the last ones of a small World and a large one. */
const RADII = [1, 1.6, 2.6, 4.2, 6.8, 11];
const SURFACES = ['paving', 'tiles', 'checks', 'floorboards', 'carpet', 'lawn', 'terrazzo', 'apron', 'earth', 'concrete', 'quay'];

type View = readonly [label: string, view: Record<string, string | number>];

const target = process.argv[2];
if (target === undefined || target.startsWith('-')) {
  console.error(USAGE);
  process.exitCode = 1;
} else {
  const folder = resolve(process.env['INIT_CWD'] ?? '.', target);
  mkdirSync(folder, { recursive: true });
  const browser = await chromium.launch({ args: process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : [] });
  const take = async (views: readonly View[]) => {
    const pictures: Picture[] = [];
    // oxlint-disable-next-line no-await-in-loop -- one browser can't draw everything at once
    for (let start = 0; start < views.length; start += 4) pictures.push(...(await Promise.all(views.slice(start, start + 4).map(([label, view]) => photograph(browser, label, { nosh: '', ...view }, SIZE)))));
    return pictures;
  };
  const moods = Object.entries(MOMENTS).flatMap(([mood, times]): View[] => [
    ...times.map((time): View => [`${mood}, ${time} s`, { mood, time }]),
    [`${mood}, reduced motion`, { mood, time: 0.15, still: '' }],
  ]);
  await saveSheet(browser, `${folder}/moods.jpg`, rows(await take(moods), 4), 250);
  const wear: View[] = [
    ...RADII.map((radius): View => [`${radius} m`, { radius, mood: 'clear', time: 0.7 }]),
    ...COSMETICS.map(({ id, slot }): View => [`${id}`, { [slot]: id, mood: 'clear', time: 0.7 }]),
    ...SURFACES.map((surface): View => [surface, { surface, mood: 'clear', time: 0.7 }]),
  ];
  await saveSheet(browser, `${folder}/wear.jpg`, rows(await take(wear), 6), 240);
  await browser.close();
}
