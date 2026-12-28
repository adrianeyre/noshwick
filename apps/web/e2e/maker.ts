import { expect, type Page } from '@playwright/test';
import { PerspectiveCamera, Vector3 } from 'three';
import type { PlayerLevel } from '../../../packages/levels/src/player/index.ts';
import { placeCamera, type StageView } from '../src/drafts/view.ts';
import { EMPTY, clears, store } from './save.ts';

export const ID = 'abcd1234';

/** A Level in the city with what the test needs, on the smallest floor. */
export function draw(changes: Partial<PlayerLevel> = {}): PlayerLevel {
  return { version: 1, title: [5, 35], world: 'city', size: 'small', timeLimit: 60, targets: ['traffic cone'], objects: [{ kind: 'traffic cone', x: 0, z: -2.5, turn: 0 }], walls: [], bombs: [], powerUps: [], ...changes };
}

export interface Kept {
  readonly id?: string;
  readonly name?: string;
  readonly level?: PlayerLevel;
  readonly best?: { readonly stars: number; readonly score: number; readonly of: string } | null;
  readonly proven?: string | null;
  readonly isUnfinished?: boolean;
}

/** Opens the game as somebody who has cleared a Level of some Worlds, and has made some Levels. */
export async function keep(page: Page, levels: readonly Kept[], save: object = { ...EMPTY, levels: { ...clears('city', 1), ...clears('beach', 1) } }): Promise<void> {
  await store(page, save);
  await page.evaluate(
    (entries) => entries.forEach(([id, entry]) => localStorage.setItem(`noshwick.my-level.${id}`, JSON.stringify(entry))),
    levels.map(({ id = ID, level = draw(), name = '', ...rest }, index) => [id, { name, made: 1000 - index, level, best: null, proven: null, isUnfinished: false, ...rest }] as const),
  );
}

/** What is kept of a Level on the device. */
export function readKept(page: Page, id = ID): Promise<{ name: string; level: PlayerLevel; best: { stars: number; score: number } | null } | null> {
  return page.evaluate((key) => JSON.parse(localStorage.getItem(`noshwick.my-level.${key}`) ?? 'null') as never, id);
}

/** The only Level that there is, after one has been made in the test. */
export async function readOnly(page: Page): Promise<PlayerLevel> {
  const id = /my-levels\/(\w+)/.exec(page.url())![1]!;
  return (await readKept(page, id))!.level;
}

export async function openMaker(page: Page, level: PlayerLevel = draw()): Promise<void> {
  await keep(page, [{ level }]);
  await page.goto(`/?details#my-levels/${ID}/edit`);
  await expect(page.getByTestId('floor')).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('floor').locator('canvas')).toBeVisible({ timeout: 60_000 });
}

/** Where a spot on the floor is on the screen now. */
export async function locate(page: Page, x: number, z: number): Promise<[x: number, y: number]> {
  const floor = page.getByTestId('floor');
  const box = (await floor.boundingBox())!;
  const view = JSON.parse((await floor.getAttribute('data-view'))!) as StageView;
  const camera = new PerspectiveCamera();
  placeCamera(camera, view, box);
  const seen = new Vector3(x, 0, z).project(camera);
  return [box.x + ((seen.x + 1) / 2) * box.width, box.y + ((1 - seen.y) / 2) * box.height];
}

export const part = (page: Page, name: string) => page.getByRole('navigation', { name: 'Parts of the Level maker' }).getByRole('button', { name });
export const selection = (page: Page) => page.getByRole('region', { name: 'Selected' });

/** Clears a Level whose only Target is straight ahead of the hole. */
export async function swallowAhead(page: Page, key = 'ArrowUp'): Promise<void> {
  await page.getByRole('timer').waitFor({ timeout: 60_000 });
  await page.keyboard.down(key);
  await expect(page.getByRole('dialog', { name: 'Level cleared' })).toBeVisible({ timeout: 60_000 });
  await page.keyboard.up(key);
}
