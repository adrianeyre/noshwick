import { chromium, devices } from '@playwright/test';
import { base } from './pictures.ts';

/**
 * Times the first visit to the first Level as on a baseline phone: from the tap on the Map, which comes three seconds after
 * the page is asked for, to the first frame that can be played. Chromium slows its processor and its network down for this.
 * Run it with pnpm start:measure, with BASE_URL set to where the built app is running.
 */
const CASES = [
  { name: '4G, 9 Mbit/s and 60 ms, processor at a quarter', mbits: 9, latency: 60, slower: 4 },
  { name: 'Slow 4G, 4 Mbit/s and 100 ms, processor at a quarter', mbits: 4, latency: 100, slower: 4 },
  { name: 'Broadband, 40 Mbit/s and 20 ms, processor at a quarter', mbits: 40, latency: 20, slower: 4 },
];
const READS_THE_MAP = 3000;
const seconds = (milliseconds: number) => `${(milliseconds / 1000).toFixed(1)} s`;

const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
/* oxlint-disable no-await-in-loop -- they would slow each other down */
for (const { name, mbits, latency, slower } of CASES) {
  const { defaultBrowserType: _, ...phone } = devices['Pixel 5'];
  const context = await browser.newContext({ ...phone, baseURL: base });
  const page = await context.newPage();
  const session = await context.newCDPSession(page);
  await session.send('Network.enable');
  await session.send('Network.emulateNetworkConditions', { offline: false, latency, downloadThroughput: (mbits * 1e6) / 8, uploadThroughput: 1e6 / 8 });
  await session.send('Emulation.setCPUThrottlingRate', { rate: slower });
  const opened = Date.now();
  await page.goto('/?details', { waitUntil: 'commit' });
  const level = page.getByRole('link', { name: 'Play City' });
  await level.waitFor();
  const map = Date.now() - opened;
  await page.waitForTimeout(Math.max(0, READS_THE_MAP - map));
  const tapped = Date.now();
  await level.tap();
  await page.getByRole('timer').waitFor({ timeout: 180_000 });
  await page.getByTestId('details').filter({ hasText: 'draw calls' }).waitFor({ timeout: 60_000 });
  console.log(`${name}: the Map after ${seconds(map)}, and Level 1 ready to play ${seconds(Date.now() - tapped)} after the tap, ${seconds(Date.now() - opened)} after opening the game`);
  await context.close();
}
/* oxlint-enable no-await-in-loop */
await browser.close();
