import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { STARTERS } from '@noshwick/levels/starters';
import { type Browser, chromium } from '@playwright/test';
import { ID, keep } from '../e2e/maker.ts';
import { toWebp } from './webp.ts';

const USAGE = `Usage: pnpm starters:photograph <folder> [<World>...]

Makes a picture of the starter of every World, or of those named, as the Level maker shows it. The pictures are in
docs/level-maker. Build the app and start it with pnpm preview first, and set BASE_URL to where it is running.`;

/** With the panel of the Level maker beside it, this leaves a floor that is a little wider than it is high. */
const SIZE = { width: 1200, height: 740 };

async function photograph(browser: Browser, world: string): Promise<Buffer> {
  const page = await browser.newPage({ viewport: SIZE, baseURL: process.env['BASE_URL'] ?? 'http://localhost:4173' });
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'medium'));
  await keep(page, [{ level: STARTERS[world]! }]);
  await page.goto(`/?unlocked#my-levels/${ID}/edit`);
  const floor = page.getByTestId('floor');
  await floor.locator('canvas').waitFor({ timeout: 60_000 });
  await page.addStyleTag({ content: '.zoom { display: none !important; }' });
  // The models come one after another, and nothing says when the last is there.
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(4000);
  const picture = await toWebp(page, await floor.screenshot({ timeout: 60_000 }));
  await page.close();
  return picture;
}

const [target, ...named] = process.argv.slice(2);
if (target === undefined || target.startsWith('-') || named.some((world) => !Object.hasOwn(STARTERS, world))) {
  console.error(USAGE);
  process.exitCode = 1;
} else {
  const folder = resolve(process.env['INIT_CWD'] ?? '.', target);
  mkdirSync(folder, { recursive: true });
  const browser = await chromium.launch({ args: ['--mute-audio', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])] });
  for (const world of named.length > 0 ? named : Object.keys(STARTERS)) {
    // oxlint-disable-next-line no-await-in-loop -- without a graphics card, several at once lose their pictures
    const picture = await photograph(browser, world);
    const name = `${world.replaceAll(' ', '-')}.webp`;
    writeFileSync(`${folder}/${name}`, picture);
    console.log(`${name} ${Math.round(picture.length / 1000)} kB`);
  }
  await browser.close();
}
