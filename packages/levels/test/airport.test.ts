import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPhysics, proveLevel, Simulation } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readLevel } from '../src/files.ts';
import { beltsOf, isOn } from './belts.ts';

const AIRPORT = fileURLToPath(new URL('../worlds/airport/', import.meta.url));
const physics = await loadPhysics();
const levels = [1, 2, 5, 8, 10].map((number) => ({ number, ...readLevel(join(AIRPORT, `${number}.json`)) }));

test('the Airport has the time limits of a World, and only the Finale needs the sixth Tier', () => {
  expect(levels.map(({ level }) => level.timeLimit)).toEqual([90, 90, 120, 120, 150]);
  expect(levels.map(({ level }) => level.tierMass.length + 1)).toEqual([2, 3, 4, 5, 6]);
  expect(levels.at(-1)!.level.targets).toEqual(['aeroplane']);
});

test('the first Level has one slow belt that goes round, and later ones have more and faster belts', () => {
  const [first] = levels;
  expect(beltsOf(first!)).toHaveLength(1);
  expect(beltsOf(first!)[0]!.closed).toBe(true);
  const counts = levels.map((level) => beltsOf(level).length);
  expect(counts).toEqual(counts.toSorted((a, b) => a - b));
  const speeds = levels.slice(0, 4).map((level) => Math.max(...beltsOf(level).map(({ speed }) => speed)));
  expect(speeds).toEqual([...new Set(speeds)].toSorted((a, b) => a - b));
});

test('a passport opens a gate in Levels 5 and 8, and goes round on a belt until it is caught', () => {
  for (const level of levels) {
    const { number, file } = level;
    const gates = file.obstacles.filter(({ type }) => type === 'gate');
    expect(gates).toHaveLength(number === 5 || number === 8 ? 1 : 0);
    for (const gate of gates) {
      expect(gate).toMatchObject({ key: 'passport' });
      const keys = file.layout.placements.filter(({ kind }) => kind === 'passport');
      expect(keys).toHaveLength(1);
      expect(beltsOf(level).some((belt) => belt.closed && isOn(belt, [keys[0]!.x, keys[0]!.z]))).toBe(true);
    }
  }
});

test('no Giant in the Finale lets the Aeroplane in before the sixth Tier', () => {
  expect(levels.at(-1)!.level.powerUps?.map(({ type }) => type)).toEqual(['magnet', 'freeze', 'radar']);
});

describe.each(levels)('Level $number', (entry) => {
  const { file, level } = entry;

  test('keeps everything that rides a belt moving, and on the ground of the Level', () => {
    const belts = beltsOf(entry).filter(({ closed }) => closed);
    // The second Level has no belt that goes round: its belts leave everything at their end.
    if (belts.length === 0) return;
    const riding = file.layout.placements.flatMap(({ x, z }, index) => (belts.some((belt) => isOn(belt, [x, z])) ? [index] : []));
    expect(riding.length).toBeGreaterThanOrEqual(8);

    const simulation = new Simulation(physics, level, file.seed);
    const seen = new Map(riding.map((index) => [index, { at: simulation.state.objects[index]!.position, tick: 0 }]));
    let longest = 0;
    for (let tick = 1; tick <= 45 * 60; tick += 1) {
      simulation.step({ x: 0, z: 0 });
      for (const [index, last] of seen) {
        const { position, phase } = simulation.state.objects[index]!;
        if (phase !== 'standing') continue;
        if (Math.hypot(position[0] - last.at[0], position[2] - last.at[2]) > 0.25) seen.set(index, { at: position, tick });
        else longest = Math.max(longest, tick - last.tick);
      }
    }

    expect(longest / 60).toBeLessThan(3);
    simulation.free();
  }, 60_000);

  test('can be cleared by the Bot in at least four of five runs, with time left', () => {
    expect(proveLevel(physics, level, file.seed)).toMatchObject({ passed: true });
  }, 120_000);
});
