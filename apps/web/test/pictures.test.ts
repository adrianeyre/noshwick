import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { ITEMS } from '../src/avatar/items.ts';
import { CAMPAIGN } from '../src/progress/campaign.ts';
import { PICTURED, SCENES } from '../src/stage/worlds.ts';

const folder = (path: string) => new URL(`../src/${path}/`, import.meta.url);
const inFolder = (path: string) => readdirSync(folder(path)).map((file) => file.replace('.webp', '')).toSorted();

describe('the pictures that the interface has of things in the game', () => {
  test('are of everything on the Avatar screen, and nothing else (pnpm items:photograph)', () => {
    expect(inFolder('avatar/items')).toEqual([...ITEMS.keys()].toSorted());
  });

  test('are of every object that a picture shows, and nothing else (pnpm objects:photograph)', () => {
    expect(inFolder('stage/objects')).toEqual(PICTURED.map((kind) => kind.replaceAll(' ', '-')).toSorted());
  });

  test('know every World', () => {
    expect(Object.keys(SCENES).toSorted()).toEqual(CAMPAIGN.map(({ id }) => id).toSorted());
    expect(existsSync(new URL('hole.svg', folder('stage')))).toBe(true);
  });
});
