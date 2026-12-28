import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPhysics, massOf, Simulation } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readLevel } from '../src/files.ts';

const GARDEN = fileURLToPath(new URL('../worlds/garden/', import.meta.url));
const physics = await loadPhysics();
const levels = [1, 2, 5, 8, 10].map((number) => ({ number, ...readLevel(join(GARDEN, `${number}.json`)) }));

const sprinklersIn = ({ mechanics }: (typeof levels)[number]['level']) => (mechanics ?? []).filter((mechanic) => mechanic.type === 'sprinkler');
/** From the start of the first drag, the hole only makes one small move, so what moves is moved by the water. */
const WATCHED = 40;

test('the Garden has the time limits of a World, and only the Finale needs the sixth Tier', () => {
  expect(levels.map(({ level }) => level.timeLimit)).toEqual([90, 90, 120, 120, 150]);
  expect(levels.map(({ level }) => level.tierMass.length + 1)).toEqual([3, 3, 4, 5, 6]);
  expect(levels.at(-1)!.level.targets).toEqual(['shed']);
});

test('the first Level has one kind of sprinkler that never turns, well away from the start', () => {
  const { level } = levels[0]!;
  const [only, ...others] = sprinklersIn(level);
  expect(others).toEqual([]);
  expect(only).toMatchObject({ jets: 1, sweep: 0 });
  for (const { kind, x, z } of level.objects) if (only!.kinds.includes(kind)) expect(Math.hypot(x, z)).toBeGreaterThan(only!.reach);
});

test('later Levels have more water to deal with', () => {
  const counts = levels.map(({ level }) => {
    const kinds = new Set(sprinklersIn(level).flatMap((its) => its.kinds));
    return level.objects.filter(({ kind }) => kinds.has(kind)).length;
  });
  expect(counts).toEqual(counts.toSorted((a, b) => a - b));
  expect(counts.at(-1)).toBeGreaterThan(counts[0]!);
});

test('nothing in the Finale is as heavy as the Shed, and no Giant lets it in early', () => {
  const { level } = levels.at(-1)!;
  const [shed, ...others] = level.objects.toSorted((a, b) => massOf(b) - massOf(a));
  expect(shed!.kind).toBe('shed');
  expect(massOf(others[0]!)).toBeLessThan(massOf(shed!));
  expect(level.powerUps?.map(({ type }) => type)).toEqual(['magnet', 'freeze']);
});

describe.each(levels)('Level $number', ({ level, file }) => {
  test('the water pushes objects about, but leaves every Target standing where the hole can reach it', () => {
    const simulation = new Simulation(physics, level, file.seed);
    simulation.step({ x: 0.01, z: 0 });
    for (let tick = 0; tick < WATCHED * 60; tick += 1) simulation.step({ x: 0, z: 0 });

    let pushed = 0;
    for (const { spec: { kind, x: startX, z: startZ }, phase, position: [x, , z] } of simulation.state.objects) {
      if (Math.hypot(x - startX, z - startZ) > 0.5) pushed += 1;
      if (!level.targets.includes(kind) || phase === 'swallowed') continue;
      expect(phase, kind).toBe('standing');
      expect(Math.abs(x), kind).toBeLessThan(level.width / 2);
      expect(Math.abs(z), kind).toBeLessThan(level.depth / 2);
    }
    expect(pushed).toBeGreaterThanOrEqual(3);
    simulation.free();
  }, 60_000);
});
