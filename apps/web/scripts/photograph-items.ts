import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { base } from './pictures.ts';

const USAGE = `Usage: pnpm items:photograph [<item>...]

Makes the pictures of everything that the player can choose on the Avatar screen, in src/avatar/items. An item is a field and an
option, such as "hair-bob" or "outfit-knight". Without one it makes all of them. Start the app with pnpm dev first, and set
BASE_URL if it isn't at ${base}.`;

const names = process.argv.slice(2);
const folder = fileURLToPath(new URL('../src/avatar/items/', import.meta.url));
const browser = await chromium.launch({ args: ['--mute-audio', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])] });
const page = await browser.newPage({ baseURL: base });
await page.goto('/#privacy');
const all = await page.evaluate(async (path) => [...((await import(/* @vite-ignore */ path)) as { ITEMS: ReadonlyMap<string, unknown> }).ITEMS.keys()], '/src/avatar/items.ts');
if (names.some((name) => !all.includes(name))) {
  console.error(`${USAGE}\n\nThe items are: ${all.join(', ')}`);
  process.exitCode = 1;
} else {
  const pictures = new Map<string, Buffer>();
  for (const name of names.length > 0 ? names : all) {
    // oxlint-disable-next-line no-await-in-loop -- there is only one page
    const url = await page.evaluate(async ([path, item]) => ((await import(/* @vite-ignore */ path)) as { drawItem: (name: string) => Promise<string> }).drawItem(item), ['/scripts/draw-item.ts', name] as const);
    const picture = Buffer.from(url.split(',')[1]!, 'base64');
    pictures.set(name, picture);
    console.log(`${name} ${(picture.length / 1000).toFixed(1)} kB`);
  }
  // Only now, because the development server loads the page again when a picture changes.
  mkdirSync(folder, { recursive: true });
  for (const [name, picture] of pictures) writeFileSync(`${folder}${name}.webp`, picture);
}
await browser.close();
