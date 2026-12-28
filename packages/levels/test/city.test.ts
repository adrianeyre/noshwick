import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPhysics, Simulation } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readLevel } from '../src/files.ts';

const CITY = fileURLToPath(new URL('../worlds/city/', import.meta.url));
const physics = await loadPhysics();
const levels = [1, 2, 5, 8, 10].map((number) => ({ number, ...readLevel(join(CITY, `${number}.json`)) }));

type Place = readonly [x: number, z: number];

/** Metres from a point to the line between two others. */
function distanceToLine([x, z]: Place, [ax, az]: Place, [bx, bz]: Place): number {
  const [dx, dz] = [bx - ax, bz - az];
  const share = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - ax - dx * share, z - az - dz * share);
}

/** Whether an object starts on a route that its kind drives along. The same kind elsewhere is parked. */
function drives({ file }: (typeof levels)[number], kind: string, place: Place): boolean {
  return (file.mechanics ?? []).some(
    (mechanic) =>
      mechanic.type === 'traffic' &&
      mechanic.vehicles.includes(kind) &&
      mechanic.route.some((corner, index) => distanceToLine(place, corner, mechanic.route[(index + 1) % mechanic.route.length]!) < 1),
  );
}

test('the City has the time limits of a World, and only the Finale needs the sixth Tier', () => {
  expect(levels.map(({ level }) => level.timeLimit)).toEqual([90, 90, 120, 120, 150]);
  expect(levels.map(({ level }) => level.tierMass.length + 1)).toEqual([3, 3, 4, 5, 6]);
  expect(levels.at(-1)!.level.targets).toEqual(['skyscraper']);
});

describe.each(levels)('Level $number', (each) => {
  test('has traffic that never jams while the hole stays away', () => {
    const simulation = new Simulation(physics, each.level, each.file.seed);
    const start = simulation.state.objects.map(({ position }) => position);
    const travelled = start.map(() => 0);
    let last = start;
    const SECONDS = 40;
    const slowest = Math.min(...each.file.mechanics!.map((mechanic) => (mechanic.type === 'traffic' ? mechanic.speed : Infinity)));
    for (let tick = 0; tick < SECONDS * 60; tick += 1) {
      simulation.step({ x: 0, z: 0 });
      const now = simulation.state.objects.map(({ position }) => position);
      now.forEach(([x, , z], index) => (travelled[index]! += Math.hypot(x - last[index]![0], z - last[index]![2])));
      last = now;
    }

    const moving = simulation.state.objects.flatMap(({ spec }, index) => (drives(each, spec.kind, [start[index]![0], start[index]![2]]) ? [travelled[index]!] : []));
    // At least four in every Level, and none held up for more than a third of the time.
    expect(moving.length).toBeGreaterThanOrEqual(4);
    expect(Math.min(...moving)).toBeGreaterThan((slowest * SECONDS * 2) / 3);
    simulation.free();
  }, 60_000);
});
