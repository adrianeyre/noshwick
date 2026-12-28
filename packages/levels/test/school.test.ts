import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPhysics, proveLevel, Simulation } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readLevel } from '../src/files.ts';

const SCHOOL = fileURLToPath(new URL('../worlds/school/', import.meta.url));
const physics = await loadPhysics();
const levels = [1, 2, 5, 8, 10].map((number) => ({ number, ...readLevel(join(SCHOOL, `${number}.json`)) }));

test('the School has the time limits of a World, and only the Finale needs the sixth Tier', () => {
  expect(levels.map(({ level }) => level.timeLimit)).toEqual([90, 90, 120, 120, 150]);
  expect(levels.map(({ level }) => level.tierMass.length + 1)).toEqual([3, 3, 4, 5, 6]);
  expect(levels.at(-1)!.level.targets).toEqual(['school bus']);
});

test('later Levels let out more people, and some have walls and fences', () => {
  const people = levels.map(({ file }) => file.mechanics.reduce((sum, mechanic) => (mechanic.type === 'bell' ? sum + mechanic.crowds.reduce((all, { size }) => all + size, 0) : sum), 0));
  expect(people).toEqual(people.toSorted((a, b) => a - b));
  const looks = levels.map(({ file }) => file.obstacles.flatMap((item) => (item.type === 'wall' ? [item.look] : [])));
  expect(looks[0]).toEqual([]);
  expect(new Set(looks.flat())).toEqual(new Set(['stone', 'fence']));
});

test('no Giant in the Finale lets the School bus in before the sixth Tier', () => {
  expect(levels.at(-1)!.level.powerUps?.map(({ type }) => type)).toEqual(['magnet', 'freeze']);
});

describe.each(levels)('Level $number', ({ file, level }) => {
  test('warns before a crowd comes out, and lets everyone in it reach the other door', () => {
    const simulation = new Simulation(physics, level, file.seed);
    // The timer, and so the bell, waits for the first drag.
    simulation.step({ x: 0.001, z: 0 });
    let warned = 0;
    let most = 0;
    let rang = 0;
    for (let tick = 0; tick < 60 * 60; tick += 1) {
      const { rings, warning, isOut } = simulation.state.bell!;
      if (rings > 1) break;
      if (warning > 0) {
        warned += 1 / 60;
        expect(isOut).toBe(false);
      }
      most = Math.max(most, simulation.state.people.length);
      rang = rings;
      simulation.step({ x: 0, z: 0 });
    }

    expect(rang).toBe(1);
    expect(warned).toBeGreaterThanOrEqual(2);
    expect(most).toBeGreaterThan(5);
    expect(simulation.state.people).toHaveLength(0);
    simulation.free();
  }, 60_000);

  test('can be cleared by the Bot in at least four of five runs, with time left', () => {
    expect(proveLevel(physics, level, file.seed)).toMatchObject({ passed: true });
  }, 120_000);
});
