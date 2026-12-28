import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { clearCourse } from '../e2e/courses.ts';
import { EMPTY, store } from '../e2e/save.ts';
import { toWebp } from './webp.ts';

const USAGE = `Usage: pnpm readme:photograph <folder>

Makes the pictures in the README, which are in docs/screenshots. Build the app and start it with pnpm preview first, and set
BASE_URL to where it is running.`;

const DESKTOP = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 844 };
/** The screens that show progress need some. */
const SAVE = { ...EMPTY, levels: { ...clearCourse(1, 8), ...clearCourse(2, 2) }, coins: 340, album: ['taxi', 'bench', 'pigeon'], achievements: ['first-bite'] };

const SHOTS = [
  { name: 'map', address: '/#', size: DESKTOP },
  { name: 'level', address: '/?unlocked#city/10', size: DESKTOP },
  { name: 'avatar', address: '/#avatar', size: DESKTOP },
  { name: 'shop', address: '/#shop', size: DESKTOP },
  { name: 'phone-map', address: '/#', size: PHONE },
  { name: 'phone-level', address: '/#farmyard/1', size: PHONE },
  { name: 'phone-settings', address: '/#settings', size: PHONE },
] as const;

const target = process.argv[2];
if (target === undefined || target.startsWith('-')) {
  console.error(USAGE);
  process.exitCode = 1;
} else {
  const folder = resolve(process.env['INIT_CWD'] ?? '.', target);
  mkdirSync(folder, { recursive: true });
  const browser = await chromium.launch({ args: ['--mute-audio', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])] });
  /* oxlint-disable no-await-in-loop -- without a graphics card, several at once lose their pictures */
  for (const { name, address, size } of SHOTS) {
    const page = await browser.newPage({ viewport: size, baseURL: process.env['BASE_URL'] ?? 'http://localhost:4173' });
    await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'medium'));
    await store(page, SAVE);
    await page.goto(address);
    if (address.includes('/', 2)) await page.locator('[data-models=drawn][data-avatar=drawn]').waitFor({ timeout: 90_000 });
    await page.waitForTimeout(4000);
    const picture = await toWebp(page, await page.screenshot({ timeout: 60_000 }));
    writeFileSync(`${folder}/${name}.webp`, picture);
    console.log(`${name}.webp ${Math.round(picture.length / 1000)} kB`);
    await page.close();
  }
  /* oxlint-enable no-await-in-loop */
  await browser.close();
}
