import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fits, loadPhysics, proveLevel, tierRadius } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readLevel } from '../src/files.ts';
import { REGIONS } from '../src/map.ts';

const WORLDS = fileURLToPath(new URL('../worlds/', import.meta.url));
const built = new Set(readdirSync(WORLDS));
const physics = await loadPhysics();

/** The Worlds outside the Everyday Region that are built, each of which was made to the same plan. */
const worlds = Object.entries(REGIONS)
  .filter(([region]) => region !== 'everyday')
  .flatMap(([, names]) => names.map((name) => name.replaceAll(' ', '-')))
  .filter((world) => built.has(world))
  .map((world) => ({ world, levels: [1, 2, 5, 8, 10].map((number) => ({ number, ...readLevel(join(WORLDS, world, `${number}.json`)) })) }));

const LANDMARKS: Readonly<Record<string, string>> = {
  'sushi-bar': 'sushi boat',
  arctic: 'iceberg',
  'coral-reef': 'shipwreck',
  beach: 'headland lighthouse',
  'ancient-egypt': 'pyramid',
  'stone-age-camp': 'stone circle',
  'robot-factory': 'giant robot',
  'haunted-house': 'haunted mansion',
};

test('every Region has at least one World', () => {
  expect(worlds.map(({ world }) => world)).toEqual(Object.keys(LANDMARKS));
});

describe.each(worlds)('$world', ({ world, levels }) => {
  const landmark = LANDMARKS[world]!;
  const finale = levels.at(-1)!;

  test('has the time limits of a World, and only the Finale needs the sixth Tier', () => {
    expect(levels.map(({ level }) => level.timeLimit)).toEqual([90, 90, 120, 120, 150]);
    expect(levels.map(({ level }) => level.tierMass.length + 1)).toEqual([2, 3, 4, 5, 6]);
  });

  test('ends with its Landmark, which only the last Tier lets in', () => {
    // A Sorting Level has smaller targets before it.
    expect(finale.level.targets.at(-1)).toBe(landmark);
    for (const { level } of levels.slice(0, -1)) expect(level.objects.some(({ kind }) => kind === landmark)).toBe(false);
    const spec = finale.level.objects.find(({ kind }) => kind === landmark)!;
    expect(fits(spec, tierRadius(6))).toBe(true);
    expect(fits(spec, tierRadius(5))).toBe(false);
    expect(finale.level.powerUps?.map(({ type }) => type)).not.toContain('giant');
  });

  test('has at least 25 kinds to swallow, of every Tier', () => {
    const kinds = new Map(levels.flatMap(({ level }) => level.objects.map((spec) => [spec.kind, spec] as const)));
    expect(kinds.size).toBeGreaterThanOrEqual(25);
    const tiers = [...kinds.values()].map((spec) => [1, 2, 3, 4, 5, 6].find((tier) => fits(spec, tierRadius(tier))));
    expect(new Set(tiers)).toEqual(new Set([1, 2, 3, 4, 5, 6]));
  });

  test('has a second Level that Endless can play, and one with something heavy', () => {
    const { file: { obstacles, specialRules } } = levels[1]!;
    expect(obstacles.filter(({ type }) => type === 'wall' || type === 'gate')).toEqual([]);
    expect(specialRules).toEqual([]);
    expect(levels.some(({ file }) => file.obstacles.some(({ type }) => type === 'heavy') && file.specialRules.some(({ type }) => type === 'weight'))).toBe(true);
  });

  test.each(levels)('Level $number can be cleared by the Bot in at least four of five runs, with time left', ({ file, level }) => {
    expect(proveLevel(physics, level, file.seed)).toMatchObject({ passed: true });
  }, 120_000);
});
