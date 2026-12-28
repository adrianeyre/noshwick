import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPhysics, Simulation, tierRadius, TICKS_PER_SECOND } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readLevel } from '../src/files.ts';

const WORLD = fileURLToPath(new URL('../worlds/haunted-house/', import.meta.url));
const physics = await loadPhysics();
const levels = [1, 2, 5, 8, 10].map((number) => ({ number, ...readLevel(join(WORLD, `${number}.json`)) }));

const rising = (values: readonly number[]) => expect(values).toEqual(values.toSorted((a, b) => a - b));
const hauntOf = ({ file }: Pick<(typeof levels)[number], 'file'>) => file.mechanics.flatMap((mechanic) => (mechanic.type === 'haunt' ? [mechanic] : []))[0]!;

// The plan that it shares with other Worlds is tested in other-regions.test.ts.
test('the first Level is safe: one ghost moves only what the player needn\'t swallow, away from the start', () => {
  const [first] = levels as [(typeof levels)[number]];
  const { ghosts, kinds } = hauntOf(first);
  expect(ghosts).toBe(1);
  expect(kinds.filter((kind) => first.level.targets.includes(kind))).toEqual([]);
  for (const { x, z } of first.level.objects.filter(({ kind }) => kinds.includes(kind))) expect(Math.hypot(x, z)).toBeGreaterThan(5);
});

test('later Levels have more ghosts, which move things further, and soon some of the Targets', () => {
  const haunts = levels.map(hauntOf);
  rising(haunts.map(({ ghosts }) => ghosts));
  rising(haunts.map(({ distance }) => distance));
  for (const { level, file } of levels.slice(1, 3)) expect(hauntOf({ file }).kinds.some((kind) => level.targets.includes(kind))).toBe(true);
});

test('nothing in it would frighten a young child', () => {
  for (const { level } of levels) for (const { kind } of level.objects) expect(kind).not.toMatch(/grave|tomb|coffin|skull|skeleton|bone|blood|zombie/);
});

describe.each(levels)('Haunted house Level $number', ({ file, level }) => {
  test('keeps whatever the ghosts move upright and in reach, and leaves everything else alone', () => {
    const simulation = new Simulation(physics, level, file.seed);
    const { kinds } = hauntOf({ file });
    simulation.step({ x: 1e-6, z: 0 });
    const moved = new Set<number>();
    for (let tick = 0; tick < (level.timeLimit - 1) * TICKS_PER_SECOND; tick += 1) {
      simulation.step({ x: 0, z: 0 });
      for (const { phase, object } of simulation.state.ghosts) if (phase === 'moving') moved.add(object!);
    }
    const { ghosts, objects } = simulation.state;
    const held = new Set(ghosts.map(({ object }) => object));
    expect(moved.size).toBeGreaterThan(2);
    const widest = tierRadius(level.tierMass.length + 1);
    objects.forEach(({ spec, position: [x, y, z], rotation }, index) => {
      const place = level.objects[index];
      if (!place || spec.pickup) return;
      const where = `the ${spec.kind} at ${x.toFixed(1)}, ${z.toFixed(1)}`;
      if (!kinds.includes(spec.kind)) {
        expect(Math.hypot(x - place.x, z - place.z), where).toBeLessThan(0.1);
        return;
      }
      if (held.has(index)) return;
      expect(Math.hypot(rotation[0], rotation[2]), `lean of ${where}`).toBeLessThan(0.05);
      expect(y, `height of ${where}`).toBeCloseTo(spec.size[1] / 2, 1);
      // There are no walls, so the widest hole can get to anything that is not deep in a corner.
      const [offX, offZ] = [Math.abs(x) - (level.width / 2 - widest), Math.abs(z) - (level.depth / 2 - widest)];
      expect(Math.hypot(Math.max(0, offX), Math.max(0, offZ)), where).toBeLessThan(0.95 * widest);
    });
    simulation.free();
  }, 60_000);
});
