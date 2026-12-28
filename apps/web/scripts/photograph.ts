import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium, type Browser } from '@playwright/test';
import { base, DESKTOP, PHONE, photograph, saveSheet, SIDES } from './pictures.ts';

const USAGE = `Usage: pnpm models:photograph <folder> [<kind>...]

Makes the pictures that a model pull request must show, one sheet for each kind, such as "apple tree".
Without a kind, photographs all of them, and the whole set together. Start the app first with pnpm dev,
or set BASE_URL to where it is running.`;

async function photographModel(browser: Browser, folder: string, kind: string, zoom: number): Promise<void> {
  const from = (label: string, view: Record<string, string | number>, size?: typeof PHONE) => photograph(browser, label, { models: kind, ...view }, size);
  const sides = await Promise.all(Object.entries(SIDES).map(([label, turn]) => from(label, { turn, zoom, tilt: 12 })));
  const corner = await Promise.all([
    from('Above', { zoom, tilt: 89 }),
    from('High', { zoom, turn: 35, tilt: 25 }),
    from('Medium', { zoom, turn: 35, tilt: 25, detail: 'medium' }),
    from('Low', { zoom, turn: 35, tilt: 25, detail: 'low' }),
  ]);
  const closest = await Promise.all([
    from('Closest view on a desktop', { turn: 35 }, DESKTOP),
    from('Closest view on a phone', { turn: 35, detail: 'medium' }, PHONE),
    from('Collision shape', { zoom, turn: 35, tilt: 25, shape: 1 }),
  ]);
  await saveSheet(browser, `${folder}/${kind.replaceAll(' ', '-')}.jpg`, [sides, corner, closest], 390);
}

const [target, ...chosen] = process.argv.slice(2);
if (target === undefined || target.startsWith('-')) {
  console.error(USAGE);
  process.exitCode = 1;
} else {
  // pnpm runs scripts in their package, but the path is relative to where the command was typed.
  const folder = resolve(process.env['INIT_CWD'] ?? '.', target);
  mkdirSync(folder, { recursive: true });
  const browser = await chromium.launch({ args: ['--mute-audio', ...(process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : [])] });
  try {
    const page = await browser.newPage();
    await page.goto(`${base}/?models`);
    const options = page.getByRole('combobox', { name: 'Model' }).locator('option:not([value=""])');
    await options.first().waitFor({ state: 'attached' });
    const kinds = await options.evaluateAll((all) =>
      all.map((option) => ({ kind: (option as HTMLOptionElement).value, zoom: Number((option as HTMLOptionElement).dataset['zoom']) })),
    );
    await page.close();
    const unknown = chosen.filter((kind) => !kinds.some((each) => each.kind === kind));
    if (unknown.length > 0) throw new Error(`There is no model for ${unknown.join(' or ')}`);

    for (const { kind, zoom } of kinds) {
      // oxlint-disable-next-line no-await-in-loop -- one browser can't draw every model at once
      if (chosen.length === 0 || chosen.includes(kind)) await photographModel(browser, folder, kind, zoom);
    }
    if (chosen.length === 0) {
      // The more there are, the further away the camera must be.
      const zoom = Math.min(0.85, 1.6 / Math.sqrt(kinds.length));
      const set = await Promise.all([
        photograph(browser, 'Desktop', { models: '', zoom }, DESKTOP),
        photograph(browser, 'Phone', { models: '', zoom: zoom * 0.85, detail: 'medium' }, PHONE),
      ]);
      await saveSheet(browser, `${folder}/reference-set.jpg`, [set], 800);
    }
  } finally {
    await browser.close();
  }
}
