import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPhysics, proveLevel, Simulation } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readLevel } from '../src/files.ts';

const KITCHEN = fileURLToPath(new URL('../worlds/kitchen/', import.meta.url));
const physics = await loadPhysics();
const levels = [1, 2, 5, 8, 10].map((number) => ({ number, ...readLevel(join(KITCHEN, `${number}.json`)) }));

test('the Kitchen has the time limits of a World, and only the Finale needs the sixth Tier', () => {
  expect(levels.map(({ level }) => level.timeLimit)).toEqual([90, 90, 120, 120, 150]);
  expect(levels.map(({ level }) => level.tierMass.length + 1)).toEqual([3, 3, 4, 5, 6]);
  expect(levels.at(-1)!.level.targets).toEqual(['fridge']);
});

test('later Levels have more that heats up, and Shrink the hole further', () => {
  const heats = levels.map(({ file }) => file.mechanics.flatMap((mechanic) => (mechanic.type === 'heat' ? [mechanic] : [])));
  const hot = levels.map(({ file }, index) => file.layout.placements.filter(({ kind }) => heats[index]!.some(({ kinds }) => kinds.includes(kind))).length);
  expect(hot).toEqual(hot.toSorted((a, b) => a - b));
  const scales = heats.map((all) => Math.min(...all.map(({ scale }) => scale)));
  expect(scales).toEqual(scales.toSorted((a, b) => b - a));
});

test('no Giant in the Finale lets the Fridge in before the sixth Tier', () => {
  expect(levels.at(-1)!.level.powerUps?.map(({ type }) => type)).toEqual(['magnet', 'freeze']);
});

describe.each(levels)('Level $number', ({ file, level }) => {
  test('warns before anything is hot, and then lets it cool for longer than it was hot', () => {
    const simulation = new Simulation(physics, level, file.seed);
    // The timer, and so the heat, waits for the first drag.
    simulation.step({ x: 0.001, z: 0 });
    const warned = new Map<number, number>();
    const ticks = { warning: 0, hot: 0, cool: 0 };
    for (let tick = 0; tick < 60 * 60; tick += 1) {
      for (const { object, phase, left } of simulation.state.heated) {
        // The wait before the first warning is not part of the pattern.
        if (phase !== 'cool' || warned.has(object)) ticks[phase] += 1;
        if (phase === 'warning') warned.set(object, left);
        if (phase === 'hot') expect(warned.get(object)).toBeLessThan(0.05);
      }
      simulation.step({ x: 0, z: 0 });
    }

    expect(warned.size).toBeGreaterThanOrEqual(3);
    expect(ticks.hot).toBeGreaterThan(0);
    expect(ticks.cool).toBeGreaterThan(ticks.hot);
    for (const mechanic of file.mechanics) if (mechanic.type === 'heat') expect(mechanic.warning).toBeGreaterThanOrEqual(2);
    simulation.free();
  }, 60_000);

  test('can be cleared by the Bot in at least four of five runs, with time left', () => {
    expect(proveLevel(physics, level, file.seed)).toMatchObject({ passed: true });
  }, 120_000);
});
