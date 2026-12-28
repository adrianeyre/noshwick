import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { clearCourse } from '../e2e/courses.ts';
import { openLevel, crates, waitUntilDrawn } from '../e2e/level.ts';
import { EMPTY, store } from '../e2e/save.ts';
import { photographPages } from './photograph-look.ts';

const USAGE = `Usage: pnpm identity:photograph <folder>

Makes "screens.jpg", every main screen on a desktop and a phone. Build the app and start it with pnpm preview first, and set
BASE_URL to where it is running.`;

const target = process.argv[2];
if (target === undefined || target.startsWith('-')) {
  console.error(USAGE);
  process.exitCode = 1;
} else {
  const folder = resolve(process.env['INIT_CWD'] ?? '.', target);
  mkdirSync(folder, { recursive: true });
  const browser = await chromium.launch({ args: ['--mute-audio', ...(process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : [])] });
  await photographPages(browser, `${folder}/screens.jpg`, async (page, shoot) => {
    const save = { ...EMPTY, levels: clearCourse(1, 2), coins: 340, album: ['taxi', 'bench', 'pigeon'], achievements: ['first-bite'] };
    await store(page, save);
    /* oxlint-disable no-await-in-loop -- there is only one page */
    for (const [id, name] of [['', 'The Map'], ['avatar', 'The Avatar'], ['album', 'The Album'], ['shop', 'The shop'], ['achievements', 'Achievements'], ['settings', 'Settings']] as const) {
      await page.goto(`/#${id}`);
      await page.waitForTimeout(3500);
      await shoot(name);
    }
    /* oxlint-enable no-await-in-loop */
    await page.goto('/#city/1');
    await page.locator('[data-models=drawn][data-avatar=drawn]').waitFor({ timeout: 90_000 });
    await page.waitForTimeout(800);
    await shoot('The first Level');
    await openLevel(page, crates([[20, 20]]));
    await waitUntilDrawn(page);
    await page.addStyleTag({ content: '.details { opacity: 0 }' });
    await page.getByRole('button', { name: 'Pause' }).click();
    await shoot('Paused');
  });
  await browser.close();
}
