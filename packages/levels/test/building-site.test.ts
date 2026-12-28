import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findLoads, loadPhysics, proveLevel, Simulation } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readLevel } from '../src/files.ts';

const BUILDING_SITE = fileURLToPath(new URL('../worlds/building-site/', import.meta.url));
const physics = await loadPhysics();
const levels = [1, 2, 5, 8, 10].map((number) => ({ number, ...readLevel(join(BUILDING_SITE, `${number}.json`)) }));

test('the Building site has the time limits of a World, and only the Finale needs the sixth Tier', () => {
  expect(levels.map(({ level }) => level.timeLimit)).toEqual([90, 90, 120, 120, 150]);
  expect(levels.map(({ level }) => level.tierMass.length + 1)).toEqual([3, 3, 4, 5, 6]);
  expect(levels.at(-1)!.level.targets).toEqual(['crane']);
});

test('later Levels bring more loads, and the first has one slow crane', () => {
  const loads = levels.map(({ level }) => findLoads(level.objects, level.mechanics).size);
  expect(loads).toEqual(loads.toSorted((a, b) => a - b));
  const cranes = levels.map(({ file }) => file.mechanics.flatMap((mechanic) => (mechanic.type === 'crane' ? [mechanic] : [])));
  expect(cranes.map((all) => all.length)).toEqual([1, 1, 2, 2, 2]);
  const speeds = cranes.map((all) => Math.max(...all.map(({ speed }) => speed)));
  expect(speeds).toEqual(speeds.toSorted((a, b) => a - b));
});

test('bombs come in only once the cranes are familiar', () => {
  expect(levels.map(({ file }) => file.obstacles.some(({ type }) => type === 'bomb'))).toEqual([false, false, true, true, true]);
});

test('before the Finale, a crane brings some of the Targets', () => {
  for (const { level } of levels.slice(0, -1)) {
    expect([...findLoads(level.objects, level.mechanics)].some((index) => level.targets.includes(level.objects[index]!.kind))).toBe(true);
  }
});

test('no Giant in the Finale lets the Crane in before the sixth Tier', () => {
  expect(levels.at(-1)!.level.powerUps?.map(({ type }) => type)).toEqual(['magnet', 'freeze']);
});

describe.each(levels)('Level $number', ({ file, level }) => {
  test('marks every load before it falls, and all of them land on their marks', () => {
    const simulation = new Simulation(physics, { ...level, timeLimit: 600 }, file.seed);
    const loads = findLoads(level.objects, level.mechanics);
    // The timer, and so the cranes, wait for the first drag. The hole then stays in the middle, out of the way.
    simulation.step({ x: 0.001, z: 0 });
    const warned = new Map<number, number>();
    for (let tick = 0; tick < 60 * 120; tick += 1) {
      for (const { load, mark, phase } of simulation.state.cranes) {
        if (phase !== 'warning' || load === null) continue;
        expect(mark).toMatchObject({ x: level.objects[load]!.x, z: level.objects[load]!.z });
        warned.set(load, (warned.get(load) ?? 0) + 1 / 60);
      }
      simulation.step({ x: 0, z: 0 });
    }

    expect([...warned.keys()].toSorted((a, b) => a - b)).toEqual([...loads].toSorted((a, b) => a - b));
    for (const seconds of warned.values()) expect(seconds).toBeGreaterThanOrEqual(1.5);
    for (const load of loads) {
      const { isCarried, position: [x, , z], spec } = simulation.state.objects[load]!;
      expect(isCarried).toBe(false);
      // One that comes down on another slides off beside it.
      expect(Math.hypot(x - spec.x, z - spec.z), spec.kind).toBeLessThan(7);
    }
    simulation.free();
  }, 60_000);

  test('can be cleared by the Bot in at least four of five runs, with time left', () => {
    expect(proveLevel(physics, level, file.seed)).toMatchObject({ passed: true });
  }, 120_000);
});
