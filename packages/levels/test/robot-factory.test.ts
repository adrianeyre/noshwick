import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPhysics, massOf, proveLevel, Simulation, TICKS_PER_SECOND } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readLevel } from '../src/files.ts';

const WORLD = fileURLToPath(new URL('../worlds/robot-factory/', import.meta.url));
const physics = await loadPhysics();
const levels = [1, 2, 5, 8, 10].map((number) => ({ number, ...readLevel(join(WORLD, `${number}.json`)) }));
type Level = (typeof levels)[number]['level'];

const beltsOf = ({ mechanics }: Level) => (mechanics ?? []).filter((mechanic) => mechanic.type === 'conveyor');

/** The Level as it is once every switch has been used: those belts run the other way. */
function turnedRound(level: Level): Level {
  return { ...level, mechanics: level.mechanics!.map((mechanic) => (mechanic.type === 'conveyor' && mechanic.switch ? { ...mechanic, path: mechanic.path.toReversed() } : mechanic)) };
}

test('the first Level has one slow belt that ends, and its switch is in sight of the start', () => {
  const [first, ...others] = levels.map(({ level }) => beltsOf(level));
  expect(first).toHaveLength(1);
  const [{ closed, speed, switch: plate }] = first as [(typeof first & object)[number]];
  expect(closed).toBe(false);
  for (const other of others.flat()) expect(other.speed).toBeGreaterThan(speed);
  expect(Math.hypot(plate!.x, plate!.z)).toBeGreaterThan(1.5);
  expect(Math.hypot(plate!.x, plate!.z)).toBeLessThan(5);
});

test('nothing in the Finale is as heavy as the Giant robot', () => {
  const [robot, ...others] = levels.at(-1)!.level.objects.toSorted((a, b) => massOf(b) - massOf(a));
  expect(robot!.kind).toBe('giant robot');
  expect(massOf(others[0]!)).toBeLessThan(massOf(robot!));
});

describe.each(levels)('Level $number', ({ level, file }) => {
  test('has a belt with a switch, and the hole never starts on a plate', () => {
    const plates = beltsOf(level).flatMap((belt) => (belt.switch ? [belt.switch] : []));
    expect(plates.length).toBeGreaterThan(0);
    for (const { x, z } of plates) expect(Math.hypot(x, z)).toBeGreaterThan(1.2);
  });

  test.each([['as they start', level], ['turned round', turnedRound(level)]] as const)('the belts leave every Target in reach, %s', (_, shown) => {
    const simulation = new Simulation(physics, shown, file.seed);
    // The hole goes nowhere, so only the belts and the traffic move anything.
    simulation.step({ x: 0.01, z: 0 });
    for (let tick = 0; tick < (level.timeLimit - 1) * TICKS_PER_SECOND; tick += 1) simulation.step({ x: 0, z: 0 });

    // These Levels have no walls, so whatever lies on the floor within the Level can be reached.
    expect(level.obstacles?.some(({ type }) => type === 'wall' || type === 'gate') ?? false).toBe(false);
    const { objects } = simulation.state;
    expect(objects.filter(({ spec, position: [x, , z] }) => Math.hypot(x - spec.x, z - spec.z) > 3).length).toBeGreaterThanOrEqual(5);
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

  test('the Bot clears it with every switch used, too', () => {
    expect(proveLevel(physics, turnedRound(level), file.seed)).toMatchObject({ passed: true });
  }, 120_000);
});
