import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Bot, fits, loadPhysics, Simulation, tierRadius, type ObjectSpec } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readLevel } from '../src/files.ts';

const CAMP = fileURLToPath(new URL('../worlds/stone-age-camp/', import.meta.url));
const physics = await loadPhysics();
const levels = [1, 2, 5, 8, 10].map((number) => ({ number, ...readLevel(join(CAMP, `${number}.json`)) }));
const BOULDERS = ['boulder small', 'boulder medium', 'boulder large'];

const sorted = levels.filter(({ level }) => level.specialRules?.some(({ type }) => type === 'sorting'));

test('the first Level introduces the order with two sizes, and the Finale ends it with the Stone circle', () => {
  expect(sorted.map(({ number, level }) => [number, level.targets])).toEqual([
    [1, BOULDERS.slice(0, 2)],
    [5, BOULDERS],
    [10, [...BOULDERS, 'stone circle']],
  ]);
});

describe.each(sorted)('Level $number', ({ level, file }) => {
  test('a boulder out of order costs 3 seconds and comes back, and the Bot can still clear the Level', () => {
    // At its last Tier from the first swallow, or a larger boulder would never fit before a smaller one.
    const grown = { ...level, tierMass: level.tierMass.map(() => 0.1) };
    const simulation = new Simulation(physics, grown, file.seed);
    const go = (index: number) => {
      for (let tick = 0; tick < 20 * 60 && simulation.state.objects[index]!.phase !== 'swallowed'; tick += 1) {
        const { hole, objects } = simulation.state;
        const [x, , z] = objects[index]!.position;
        const away = Math.hypot(x - hole.x, z - hole.z);
        const share = away > 0 ? Math.min(1, 0.12 / away) : 0;
        simulation.step({ x: (x - hole.x) * share, z: (z - hole.z) * share });
      }
    };
    const { objects, hole } = simulation.state;
    const nearest = (wanted: (spec: ObjectSpec) => boolean) =>
      objects
        .map(({ spec, position: [x, , z] }, index) => ({ index, spec, away: Math.hypot(x - hole.x, z - hole.z) }))
        .filter(({ spec }) => wanted(spec))
        .toSorted((a, b) => a.away - b.away)[0]!.index;

    go(nearest((spec) => !level.targets.includes(spec.kind) && fits(spec, tierRadius(1))));
    expect(simulation.state).toMatchObject({ next: 'boulder small', mistakes: 0 });

    const wrong = nearest(({ kind }) => kind === 'boulder medium');
    const before = simulation.state;
    go(wrong);
    const after = simulation.state;
    expect(after.mistakes).toBe(1);
    expect(before.timeLeft! - after.timeLeft! - (after.tick - before.tick) / 60).toBeCloseTo(3, 1);
    // Nothing counts, and nothing is lost.
    expect(after.targets).toEqual(before.targets);

    for (let tick = 0; tick < 5 * 60; tick += 1) simulation.step({ x: 0, z: 0 });
    expect(simulation.state.objects[wrong]!.phase).toBe('standing');

    const bot = new Bot(grown, file.seed);
    while (simulation.state.result === 'playing') simulation.step(bot.steer(simulation.state));
    expect(simulation.state.result).toBe('cleared');
    simulation.free();
  }, 120_000);
});
