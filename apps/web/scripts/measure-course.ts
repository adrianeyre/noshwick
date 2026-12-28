import { globSync } from 'node:fs';
import { sortByMap } from '@noshwick/levels/map';
import { chromium, devices } from '@playwright/test';
import { base } from './pictures.ts';

/**
 * Opens Level 1 of every World one after another, as a new player does in Course 1, on a baseline phone with a 4G
 * connection. It prints how much each downloads and how long it takes from asking for it to the first frame that can be
 * played. Nothing is fetched ahead, so this is the longest that anyone waits: Levels that have been fetched ahead are
 * then opened again, to compare. Run it with pnpm course:measure, with BASE_URL set to where the built app is running.
 */
const WORLDS = sortByMap(globSync('*/1.json', { cwd: new URL('../../../packages/levels/worlds', import.meta.url) })).map((path) => path.replace(/[\\/]1\.json$/, ''));
const QUALITY = 'medium';
const MBITS = 9;
const LATENCY = 60;
const SLOWER = 4;
/** Milliseconds. A whole World at 4G takes about half a minute. */
const PATIENCE = 300_000;

const seconds = (milliseconds: number) => `${(milliseconds / 1000).toFixed(1)} s`;
const megabytes = (bytes: number) => `${(bytes / 1e6).toFixed(1)} MB`;

const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const { defaultBrowserType: _, ...phone } = devices['Pixel 5'];
// What passes through the service worker isn't slowed down.
const context = await browser.newContext({ ...phone, baseURL: base, serviceWorkers: 'block' });
await context.addInitScript((quality) => {
  localStorage.setItem('noshwick.quality', quality);
  Object.defineProperty(navigator, 'connection', { value: { saveData: true } });
}, QUALITY);
const page = await context.newPage();
const session = await context.newCDPSession(page);
await session.send('Network.enable');
await session.send('Network.emulateNetworkConditions', { offline: false, latency: LATENCY, downloadThroughput: (MBITS * 1e6) / 8, uploadThroughput: 1e6 / 8 });
await session.send('Emulation.setCPUThrottlingRate', { rate: SLOWER });
let bytes = 0;
session.on('Network.loadingFinished', ({ encodedDataLength }) => (bytes += encodedDataLength));

async function open(world: string): Promise<number> {
  const asked = Date.now();
  await page.evaluate((id) => (window.location.hash = id), `${world}/1`);
  await page.getByRole('timer').waitFor({ timeout: PATIENCE });
  await page.getByTestId('details').filter({ hasText: 'draw calls' }).waitFor({ timeout: PATIENCE });
  return Date.now() - asked;
}

async function goToMap(): Promise<void> {
  // The first Level opens before all of it is there, and the rest counts too.
  await page.waitForLoadState('networkidle', { timeout: PATIENCE });
  await page.evaluate(() => (window.location.hash = ''));
  await page.getByRole('heading', { name: 'Everyday' }).waitFor();
  await page.waitForLoadState('networkidle', { timeout: PATIENCE });
}

await page.goto('/?details&unlocked');
await page.getByRole('heading', { name: 'Everyday' }).waitFor();
await page.waitForLoadState('networkidle', { timeout: PATIENCE });
console.log(`${QUALITY} quality, ${MBITS} Mbit/s and ${LATENCY} ms, processor at a quarter\n\n| Level | Downloads | Opens after | Opens again after |\n|---|---|---|---|`);
let total = 0;
/* oxlint-disable no-await-in-loop -- they would slow each other down */
for (const world of WORLDS) {
  bytes = 0;
  const first = await open(world);
  await goToMap();
  const own = bytes;
  const again = await open(world);
  await goToMap();
  total += own;
  console.log(`| ${world}/1 | ${megabytes(own)} | ${seconds(first)} | ${seconds(again)} |`);
}
/* oxlint-enable no-await-in-loop */
console.log(`| Course 1 | ${megabytes(total)} | | |`);
await browser.close();
