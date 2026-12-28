import { packLevels } from '@noshwick/levels/pack';
import { expect, type Page, type Route } from '@playwright/test';
import { COURSES } from './courses.ts';

type Places = readonly (readonly [x: number, z: number])[];

interface Settings {
  readonly timeLimit?: number;
  readonly tierMass?: readonly number[];
  /** Tall towers that are too big for the first Tier. */
  readonly towers?: Places;
}

/** A small Level with a crate in each place, which are its Targets. */
export function crates(places: Places, { timeLimit = 60, tierMass = [], towers = [] }: Settings = {}) {
  return {
    version: 1,
    world: 'testing ground',
    seed: 1,
    timeLimit,
    tierMass,
    objects: {
      'apple crate': { shape: 'box', size: [1.1, 1.1, 1.1], material: 'wood' },
      ...(towers.length > 0 && { tower: { shape: 'box', size: [2.4, 7, 2.4], material: 'stone' } }),
    },
    targets: ['apple crate'],
    layout: {
      width: 60,
      depth: 60,
      placements: [
        ...places.map(([x, z]) => ({ kind: 'apple crate', x, z })),
        ...towers.map(([x, z]) => ({ kind: 'tower', x, z })),
      ],
    },
  };
}

/** The file that holds a World's Levels, of the built app and while developing. "examples" has those that belong to no World. */
export const packOf = (world: string) => new RegExp(`/${world}(-[\\w-]{8})?\\.levels$`);

/** Answers for a World's file with only one Level in it. */
export const fulfillLevel = (route: Route, name: string, level: object) => route.fulfill({ contentType: 'application/octet-stream', body: packLevels({ [name]: level }) });

/** Swaps a Level, such as "city/1" or "examples/first-steps", for another. The rest of its World can't be opened then. */
export async function swapLevel(page: Page, id: string, level: object): Promise<void> {
  const [world, name] = id.split('/') as [string, string];
  await page.route(packOf(world), (route) => fulfillLevel(route, name, level));
}

/** Swaps every Level of every World for one, but not the examples. */
export async function swapEvery(page: Page, level: object): Promise<void> {
  const body = packLevels(Object.fromEntries(COURSES.map((number) => [number, level])));
  await page.route(packOf('(?!examples)[a-z-]+'), (route) => route.fulfill({ contentType: 'application/octet-stream', body }));
}

/** Opens the app with an example Level swapped for another, and waits until it is drawn. */
export async function openLevel(page: Page, level: object): Promise<void> {
  await swapLevel(page, 'examples/first-steps', level);
  await page.goto('/?details#examples/first-steps');
  await waitUntilDrawn(page);
}

export async function waitUntilDrawn(page: Page): Promise<void> {
  await expect(page.getByTestId('details')).toContainText('draw calls', { timeout: 20_000 });
}

export interface Details {
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly drawCalls: number;
  /** Objects that aren't swallowed yet. */
  readonly left: number;
  /** The box around the opening, in CSS pixels. */
  readonly screen: { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };
}

/** Reads the measurements that ?details shows. */
export async function readDetails(page: Page): Promise<Details> {
  const line = (await page.getByTestId('details').textContent()) ?? '';
  const match =
    /of (\d+) objects moving · (\d+) draw calls · hole at (-?[\d.]+), (-?[\d.]+), ([\d.]+) m wide · on screen from (-?\d+), (-?\d+) to (-?\d+), (-?\d+)/.exec(line);
  if (!match) throw new Error(`Unexpected details: ${line}`);
  const [objects, drawCalls, x, z, width, left, top, right, bottom] = match.slice(1).map(Number) as [
    number, number, number, number, number, number, number, number, number,
  ];
  return { left: objects, drawCalls, x, z, width, screen: { left, top, right, bottom } };
}

/** Drags the mouse by CSS pixels, starting in the lower part of the screen. */
export async function dragMouse(page: Page, x: number, y: number): Promise<void> {
  const { width, height } = page.viewportSize()!;
  await page.mouse.move(width / 2, height * 0.7);
  await page.mouse.down();
  await page.mouse.move(width / 2 + x, height * 0.7 + y, { steps: 8 });
  await page.mouse.up();
}

/** Waits until the timer of the Level shows some seconds. Without a graphics card, the game runs slower than the clock. */
export async function waitForTimer(page: Page, seconds: number): Promise<void> {
  await expect.poll(async () => Number(await page.getByRole('timer').textContent()), { timeout: 200_000, intervals: [100] }).toBeLessThanOrEqual(seconds);
}

/** Holds a key until the hole has gone somewhere, which takes long without a graphics card. */
export async function holdUntil(page: Page, key: string, arrived: (details: Details) => boolean): Promise<void> {
  await page.keyboard.down(key);
  await expect(async () => expect(arrived(await readDetails(page))).toBe(true)).toPass({ intervals: [50], timeout: 60_000 });
  await page.keyboard.up(key);
}

/** Steers slowly enough to swallow a crate 2.5 m ahead of the hole, and stops once it is gone. */
export async function swallowNearest(page: Page): Promise<void> {
  const { height } = page.viewportSize()!;
  let [now, before] = [await readDetails(page), Infinity];
  const { left } = now;
  // Until the hole has gone about 2.5 m, whatever the size of the screen. In Endless it then goes back to the start by
  // itself, and steering on would only use up the time.
  for (let step = 0; step < 12 && now.z > -2 && now.left === left && now.z <= before; step += 1) {
    before = now.z;
    // oxlint-disable-next-line no-await-in-loop
    await dragMouse(page, 0, -height * 0.03);
    // oxlint-disable-next-line no-await-in-loop
    await page.waitForTimeout(300);
    // oxlint-disable-next-line no-await-in-loop
    now = await readDetails(page);
  }
}
