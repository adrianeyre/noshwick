import { globSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { type Browser, chromium, type Page } from '@playwright/test';
import { sortByMap } from '@noshwick/levels/map';

const USAGE = `Usage: pnpm worlds:photograph [<name>...]

Makes the pictures of the Worlds on the Map, the large one above them ("hero") and those that app shops and browsers show
before the game is installed ("screenshots"). Without a name it makes all of them. Build the app and start it with pnpm
preview first, and set BASE_URL to where it is running.`;

const base = process.env['BASE_URL'] ?? 'http://localhost:4173';
const at = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));
/** Without a graphics card, more at once than this lose their picture. */
const AT_ONCE = 4;
const WIDE = { width: 1600, height: 900 };

interface Shot {
  readonly name: string;
  readonly level: string;
  readonly size: { readonly width: number; readonly height: number };
  /** The part to keep of the picture's height, from the top. */
  readonly keep: number;
  /** Pixels across. */
  readonly width: number;
  readonly path: string;
  readonly isClean: boolean;
}

/** The Finale of every World that is made. */
const worlds = sortByMap(globSync('*/10.json', { cwd: at('../../packages/levels/worlds') })).map((path): Shot => {
  const name = path.replace(/[\\/]10\.json$/, '');
  return { name, level: `${name}/10`, size: WIDE, keep: 0.62, width: 720, path: `src/identity/worlds/${name}.webp`, isClean: true };
});
const SHOTS: readonly Shot[] = [
  ...worlds,
  { name: 'hero', level: 'city/10', size: WIDE, keep: 1, width: 1440, path: 'src/identity/hero.webp', isClean: true },
  { name: 'screenshots', level: 'city/1', size: { width: 1280, height: 720 }, keep: 1, width: 1280, path: 'public/screenshots/wide.webp', isClean: false },
  { name: 'screenshots', level: 'farmyard/10', size: { width: 720, height: 1280 }, keep: 1, width: 720, path: 'public/screenshots/narrow.webp', isClean: false },
];

/** Cuts and shrinks a picture in the browser, which can also write WebP. */
async function convert(page: Page, png: Buffer, { keep, width }: Shot): Promise<Buffer> {
  await page.goto('about:blank');
  const url = await page.evaluate(
    async ({ source, share, across }) => {
      const image = await createImageBitmap(await (await fetch(source)).blob());
      const height = Math.round(image.height * share);
      const canvas = Object.assign(document.createElement('canvas'), { width: across, height: Math.round((across * height) / image.width) });
      const context = canvas.getContext('2d')!;
      context.imageSmoothingQuality = 'high';
      context.drawImage(image, 0, 0, image.width, height, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/webp', 0.76);
    },
    { source: `data:image/png;base64,${png.toString('base64')}`, share: keep, across: width },
  );
  return Buffer.from(url.split(',')[1]!, 'base64');
}

async function take(browser: Browser, shot: Shot): Promise<void> {
  const page = await browser.newPage({ viewport: shot.size, baseURL: base });
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'medium'));
  await page.goto(`/?unlocked#${shot.level}`);
  await page.locator('[data-models=drawn][data-avatar=drawn]').waitFor({ timeout: 100_000 });
  await page.addStyleTag({ content: shot.isClean ? '.hud, .intro, .toasts, dialog { visibility: hidden !important }' : '.toasts { visibility: hidden }' });
  await page.waitForTimeout(4000);
  const picture = await convert(page, await page.screenshot({ timeout: 60_000 }), shot);
  mkdirSync(at(shot.path.replace(/[^/]+$/, '')), { recursive: true });
  writeFileSync(at(shot.path), picture);
  console.log(`${shot.path} ${Math.round(picture.length / 1000)} kB`);
  await page.close();
}

const names = process.argv.slice(2);
const wanted = SHOTS.filter(({ name }) => names.length === 0 || names.includes(name));
if (wanted.length === 0 || names.some((name) => !SHOTS.some((shot) => shot.name === name))) {
  console.error(USAGE);
  process.exitCode = 1;
} else {
  const left = [...wanted];
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      // One browser for each, because they share one graphics process.
      const browser = await chromium.launch({ args: ['--mute-audio', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])] });
      // oxlint-disable-next-line no-await-in-loop
      for (let shot = left.shift(); shot; shot = left.shift()) await take(browser, shot);
      await browser.close();
    }),
  );
}
