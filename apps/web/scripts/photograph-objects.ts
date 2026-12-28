import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { PICTURED } from '../src/stage/worlds.ts';
import { base } from './pictures.ts';

const USAGE = `Usage: pnpm objects:photograph [<kind>...]

Makes the pictures of objects that stand in the scenes of the interface, in src/stage/objects. Without a kind it makes all of
them. Start the app with pnpm dev first, and set BASE_URL if it isn't at ${base}.`;

/** Pixels across the drawing, before what is empty around the object is cut off. */
const SIDE = 320;

const names = process.argv.slice(2);
if (names.some((name) => !PICTURED.includes(name))) {
  console.error(`${USAGE}\n\nThe kinds are: ${PICTURED.join(', ')}`);
  process.exitCode = 1;
} else {
  const folder = fileURLToPath(new URL('../src/stage/objects/', import.meta.url));
  mkdirSync(folder, { recursive: true });
  const browser = await chromium.launch({ args: ['--mute-audio', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])] });
  const page = await browser.newPage({ baseURL: base });
  await page.goto('/#privacy');
  for (const kind of names.length > 0 ? names : PICTURED) {
    // oxlint-disable-next-line no-await-in-loop -- there is only one page
    const url = await page.evaluate(
      async ({ name, side }) => {
        // The development server gives out each module by its path, so the pictures are drawn by the game's own code.
        // oxlint-disable-next-line unicorn/consistent-function-scoping -- the browser gets only what is in here
        const load = (path: string) => import(/* @vite-ignore */ path);
        const [{ getPicture, takePictures }, { takePicture }] = await Promise.all([load('/src/album/pictures.ts'), load('/src/play/picture.ts')]);
        await takePictures([name], new AbortController().signal, () => {}, { detail: 'high', draw: (renderer: unknown, model: unknown) => takePicture(renderer, model, side) });
        const image = new Image();
        image.src = getPicture(name);
        await image.decode();
        const canvas = Object.assign(document.createElement('canvas'), { width: side, height: side });
        const context = canvas.getContext('2d')!;
        context.drawImage(image, 0, 0);
        const { data } = context.getImageData(0, 0, side, side);
        let [left, top, right, bottom] = [side, side, 0, 0];
        for (let index = 3; index < data.length; index += 4) {
          if (data[index]! < 8) continue;
          const at = (index - 3) / 4;
          const [x, y] = [at % side, Math.floor(at / side)];
          [left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x + 1), Math.max(bottom, y + 1)];
        }
        const cut = Object.assign(document.createElement('canvas'), { width: right - left, height: bottom - top });
        cut.getContext('2d')!.drawImage(canvas, -left, -top);
        return cut.toDataURL('image/webp', 0.82);
      },
      { name: kind, side: SIDE },
    );
    const picture = Buffer.from(url.split(',')[1]!, 'base64');
    writeFileSync(`${folder}${kind.replaceAll(' ', '-')}.webp`, picture);
    console.log(`${kind} ${(picture.length / 1000).toFixed(1)} kB`);
  }
  await browser.close();
}
