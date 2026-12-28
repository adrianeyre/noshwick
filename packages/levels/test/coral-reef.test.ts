import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPhysics, massOf, Simulation } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readLevel } from '../src/files.ts';

const REEF = fileURLToPath(new URL('../worlds/coral-reef/', import.meta.url));
const physics = await loadPhysics();
const levels = [1, 2, 5, 8, 10].map((number) => ({ number, ...readLevel(join(REEF, `${number}.json`)) }));
type Level = (typeof levels)[number]['level'];

const currentOf = ({ mechanics }: Level) => (mechanics ?? []).find((mechanic) => mechanic.type === 'current')!;

test('the first Level has one gentle stream, which starts away from the hole', () => {
  const [first, ...others] = levels.map(({ level }) => currentOf(level));
  expect(first!.streams).toHaveLength(1);
  for (const { speed } of others) expect(speed).toBeGreaterThan(first!.speed);
  // Every point of the stream is further from the start than half its width and the hole's radius.
  const [{ path, width }] = first!.streams as [(typeof first & object)['streams'][number]];
  for (const [x, z] of path) expect(Math.hypot(x, z)).toBeGreaterThan(width / 2 + 1);
});

test('later Levels have faster currents, which move heavier things', () => {
  const currents = levels.map(({ level }) => currentOf(level));
  for (const values of [currents.map(({ speed }) => speed), currents.map(({ heaviest }) => heaviest)]) {
    expect(values).toEqual(values.toSorted((a, b) => a - b));
  }
});

test('nothing in the Finale is as heavy as the Shipwreck', () => {
  const [wreck, ...others] = levels.at(-1)!.level.objects.toSorted((a, b) => massOf(b) - massOf(a));
  expect(wreck!.kind).toBe('shipwreck');
  expect(massOf(others[0]!)).toBeLessThan(massOf(wreck!));
});

describe.each(levels)('Level $number', ({ level, file }) => {
  test('the currents drift things for the whole Level, and leave every Target in reach', () => {
    const simulation = new Simulation(physics, level, file.seed);
    const { heaviest } = currentOf(level);
    // The hole goes nowhere, so nothing but the currents moves anything, apart from what falls in at the start.
    simulation.step({ x: 0.01, z: 0 });
    for (let tick = 0; tick < level.timeLimit * 60 - 60; tick += 1) simulation.step({ x: 0, z: 0 });

    const { objects } = simulation.state;
    const drifted = objects.filter(({ phase, spec, position: [x, , z] }) => phase === 'standing' && Math.hypot(x - spec.x, z - spec.z) > 3);
    expect(drifted.length).toBeGreaterThanOrEqual(5);
    for (const { spec } of drifted) expect(massOf(spec), spec.kind).toBeLessThan(heaviest);

    // These Levels have no walls, so whatever is on the sea bed within the Level can be reached.
    expect(level.obstacles?.some(({ type }) => type === 'wall' || type === 'gate') ?? false).toBe(false);
    for (const { phase, spec, position: [x, y, z] } of objects) {
      if (phase === 'swallowed' || !level.targets.includes(spec.kind)) continue;
      const name = `${spec.kind} from ${spec.x}, ${spec.z}`;
      expect(phase, name).toBe('standing');
      expect(Math.abs(x), name).toBeLessThan(level.width / 2);
      expect(Math.abs(z), name).toBeLessThan(level.depth / 2);
      // Not on top of anything.
      expect(y, name).toBeLessThan(Math.max(...spec.size) / 2 + 0.15);
    }
    simulation.free();
  }, 120_000);
});
