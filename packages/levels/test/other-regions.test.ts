import { existsSync, readdirSync } from 'node:fs';
import { expect, test } from 'vitest';
import { REGIONS } from '../src/map.ts';
import { LANDMARKS, WORLDS } from './other-region.ts';

const built = new Set(readdirSync(WORLDS));

test('every Region has at least one World, and each of those has a test file', () => {
  const worlds = Object.entries(REGIONS)
    .filter(([region]) => region !== 'everyday')
    .flatMap(([, names]) => names.map((name) => name.replaceAll(' ', '-')))
    .filter((world) => built.has(world));
  expect(worlds).toEqual(Object.keys(LANDMARKS));
  for (const world of worlds) expect(existsSync(new URL(`other-region-${world}.test.ts`, import.meta.url)), world).toBe(true);
});
