import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPhysics, Simulation, TICKS_PER_SECOND } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readLevel } from '../src/files.ts';
import { beltsOf, isOn } from './belts.ts';

// What the Sushi bar shares with other Worlds, such as its time limits and the Bot's runs, is in other-regions.test.ts.

const SUSHI_BAR = fileURLToPath(new URL('../worlds/sushi-bar/', import.meta.url));
const physics = await loadPhysics();
const levels = [1, 2, 5, 8, 10].map((number) => ({ number, ...readLevel(join(SUSHI_BAR, `${number}.json`)) }));

test('the first Level has one slow belt that brings Targets round the start, and nothing that can go wrong', () => {
  const [first] = levels;
  const { file } = first!;
  const belts = beltsOf(first!);
  expect(belts).toHaveLength(1);
  expect(belts[0]).toMatchObject({ closed: true });
  expect(belts[0]!.speed).toBe(Math.min(...levels.flatMap((level) => beltsOf(level).map(({ speed }) => speed))));
  const riding = file.layout.placements.filter(({ x, z }) => isOn(belts[0]!, [x, z]));
  expect(riding.some(({ kind }) => file.targets.includes(kind))).toBe(true);
  expect(file.obstacles).toEqual([]);
  expect(file.specialRules).toEqual([]);
});

test('Levels 2 to 8 have more belts than the first, each faster than the last', () => {
  const developing = levels.slice(0, 4);
  for (const level of developing.slice(1)) expect(beltsOf(level).length).toBeGreaterThan(1);
  const speeds = developing.map((level) => Math.max(...beltsOf(level).map(({ speed }) => speed)));
  expect(speeds).toEqual([...new Set(speeds)].toSorted((a, b) => a - b));
});

describe.each(levels)('Level $number', (entry) => {
  const { file, level } = entry;

  test('brings what rides a belt that goes round past again, and leaves nothing out of reach', () => {
    const belts = beltsOf(entry).filter(({ closed }) => closed);
    const riding = file.layout.placements.flatMap(({ x, z }, index) => (belts.some((belt) => isOn(belt, [x, z])) ? [index] : []));
    expect(riding.length).toBeGreaterThanOrEqual(8);

    const simulation = new Simulation(physics, level, file.seed);
    const from = new Map(riding.map((index) => [index, simulation.state.objects[index]!.position]));
    const gone = new Set<number>();
    const back = new Set<number>();
    // Longer than any of these belts takes to go round.
    for (let tick = 0; tick < 75 * TICKS_PER_SECOND; tick += 1) {
      simulation.step({ x: 0, z: 0 });
      for (const [index, [x, , z]] of from) {
        const { position } = simulation.state.objects[index]!;
        const away = Math.hypot(position[0] - x, position[2] - z);
        if (away > 4) gone.add(index);
        // It may have been pushed to the other side of the belt.
        else if (away < 2 && gone.has(index)) back.add(index);
      }
    }

    const { objects } = simulation.state;
    // Whatever the waiting hole has swallowed was certainly within reach.
    const left = riding.filter((index) => objects[index]!.phase === 'standing');
    expect(left.length).toBeGreaterThan(0);
    expect(left.filter((index) => !back.has(index))).toEqual([]);
    for (const { spec, phase, position: [x, y, z] } of objects) {
      if (phase !== 'standing') continue;
      expect(Math.abs(x), spec.kind).toBeLessThan(level.width / 2);
      expect(Math.abs(z), spec.kind).toBeLessThan(level.depth / 2);
      expect(y, spec.kind).toBeGreaterThan(0);
    }
    simulation.free();
  }, 60_000);
});
