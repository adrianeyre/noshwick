import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Bot, loadPhysics, Simulation, type SimulationState } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readLevel } from '../src/files.ts';

const SUPERMARKET = fileURLToPath(new URL('../worlds/supermarket/', import.meta.url));
const physics = await loadPhysics();
const levels = [1, 2, 5, 8, 10].map((number) => ({ number, ...readLevel(join(SUPERMARKET, `${number}.json`)) }));
/** The most objects that may be moving at once, from the Mechanic's acceptance criteria. */
const MOST_AWAKE = 300;

type ObjectNow = SimulationState['objects'][number];

/** Metres that an object has moved from where it started. */
const moved = ({ position }: ObjectNow, start: ObjectNow) => Math.hypot(...position.map((value, axis) => value - start.position[axis]!));
const isRaised = ({ spec }: ObjectNow) => (spec.raised ?? 0) > 0;

test('the Supermarket has the time limits of a World, and only the Finale needs the sixth Tier', () => {
  expect(levels.map(({ level }) => level.timeLimit)).toEqual([90, 90, 120, 120, 150]);
  expect(levels.map(({ level }) => level.tierMass.length + 1)).toEqual([3, 3, 4, 5, 6]);
  expect(levels.at(-1)!.level.targets).toEqual(['delivery lorry']);
});

test('no Giant in the Finale lets the Delivery lorry in before the sixth Tier', () => {
  expect(levels.at(-1)!.level.powerUps?.map(({ type }) => type)).toEqual(['magnet', 'freeze']);
});

test('one Level is a shopping list, which ends at the checkouts', () => {
  const lists = levels.filter(({ level }) => level.specialRules?.some(({ type }) => type === 'sorting'));

  expect(lists.map(({ number }) => number)).toEqual([5]);
  expect(lists[0]!.level.targets.at(-1)).toBe('checkout');
});

describe.each(levels)('Level $number', ({ level, file }) => {
  test('has stacks that stand still while the hole stays away', () => {
    const simulation = new Simulation(physics, level, file.seed);
    const start = simulation.state.objects;
    for (let tick = 0; tick < 10 * 60; tick += 1) simulation.step({ x: 0, z: 0 });

    expect(start.filter(isRaised).length).toBeGreaterThanOrEqual(15);
    expect(simulation.awake).toBe(0);
    expect(Math.max(...simulation.state.objects.map((object, index) => moved(object, start[index]!)))).toBeLessThan(0.02);
    simulation.free();
  }, 30_000);

  test('brings stacks down when it is played, and leaves everything that fell on the ground', () => {
    const start = new Simulation(physics, level, file.seed).state.objects;
    const fell = new Set<number>();
    let mostAwake = 0;
    /** The Bot's first run, until the Level ends or a number of ticks have passed. It goes the same way each time. */
    const play = (ticks = Infinity) => {
      const simulation = new Simulation(physics, level, file.seed);
      const bot = new Bot(level, file.seed);
      while (simulation.state.result === 'playing' && simulation.state.tick < ticks) {
        simulation.step(bot.steer(simulation.state));
        mostAwake = Math.max(mostAwake, simulation.awake);
      }
      return simulation;
    };
    const whole = play();
    expect(whole.state.result).toBe('cleared');
    expect(mostAwake).toBeLessThanOrEqual(MOST_AWAKE);

    // Again, but the hole stops shortly before the end, so that the last things to topple have time to land.
    const stopped = play(whole.state.tick - 3 * 60);
    for (let tick = 0; tick < 6 * 60; tick += 1) stopped.step({ x: 0, z: 0 });
    expect(stopped.state.result).toBe('playing');
    stopped.state.objects.forEach((object, index) => {
      if (isRaised(object) && moved(object, start[index]!) > 0.5) fell.add(index);
    });
    expect(fell.size).toBeGreaterThanOrEqual(8);
    for (const index of fell) {
      const { phase, position: [x, y, z], spec } = stopped.state.objects[index]!;
      if (phase !== 'standing') continue;
      // On the ground, whichever way it lies, and not beyond the edge of the Level.
      expect(y, `${spec.kind} at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBeLessThan(Math.hypot(...spec.size) / 2 + 0.15);
      expect(Math.abs(x)).toBeLessThan(level.width / 2);
      expect(Math.abs(z)).toBeLessThan(level.depth / 2);
    }
    whole.free();
    stopped.free();
  }, 60_000);
});
