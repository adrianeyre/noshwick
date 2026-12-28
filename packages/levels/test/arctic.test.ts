import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRandom, loadPhysics, Simulation, TICKS_PER_SECOND } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readLevel } from '../src/files.ts';

const WORLD = fileURLToPath(new URL('../worlds/arctic/', import.meta.url));
const physics = await loadPhysics();
const levels = [1, 2, 5, 8, 10].map((number) => ({ number, ...readLevel(join(WORLD, `${number}.json`)) }));

// The plan that it shares with other Worlds is tested in other-regions.test.ts.
describe.each(levels)('Arctic Level $number', ({ file, level }) => {
  test('has slippery ice', () => {
    expect(file.mechanics.map(({ type }) => type)).toEqual(['ice']);
  });

  test('never strands the hole, however wildly it slides about', () => {
    // Objects never hold the hole back, so only a few are needed.
    const sparse = { ...level, objects: level.objects.filter(({ kind }) => level.targets.includes(kind)) };
    for (const seed of [1, 2, 3]) {
      const random = createRandom(seed);
      const simulation = new Simulation(physics, sparse, seed);
      const home = simulation.state.hole;
      const dragTo = (x: number, z: number, seconds: number) => {
        const ticks = seconds * TICKS_PER_SECOND;
        const { hole } = simulation.state;
        for (let tick = 0; tick < ticks; tick += 1) simulation.step({ x: (x - hole.x) / ticks, z: (z - hole.z) / ticks });
        for (let tick = 0; tick < 3 * TICKS_PER_SECOND; tick += 1) simulation.step({ x: 0, z: 0 });
      };
      for (let slide = 0; slide < 8; slide += 1) dragTo((random() - 0.5) * level.width * 1.5, (random() - 0.5) * level.depth * 1.5, 0.5);
      // A long drag may end at a wall, so the way home is in two parts, as a player would take it.
      dragTo(home.x, simulation.state.hole.z, 3);
      dragTo(home.x, home.z, 3);
      dragTo(home.x, home.z, 3);

      const { hole } = simulation.state;
      expect(Math.hypot(hole.x - home.x, hole.z - home.z), `with seed ${seed}`).toBeLessThan(0.5);
      simulation.free();
    }
  }, 60_000);
});

test('the ice gets more slippery from Level to Level, and the first Level is all snow beyond one pond', () => {
  const grips = levels.map(({ file }) => file.mechanics.flatMap((mechanic) => (mechanic.type === 'ice' ? [mechanic.grip] : []))[0]!);
  expect(grips).toEqual(grips.toSorted((a, b) => b - a));
  expect(levels[0]!.file.mechanics[0]).toMatchObject({ ice: [expect.anything()] });
  expect(levels[0]!.file.obstacles).toEqual([]);
});

test('no animal of the south lives here', () => {
  for (const { level } of levels) for (const { kind } of level.objects) expect(kind).not.toContain('penguin');
});
