import { describe, expect, test } from 'vitest';
import type { ObjectSpec, Simulation } from '../src/index.ts';
import { CUBE, drag, openLevel, start, wait } from './play.ts';

/** The Barn, with its collision shape from packages/models/models/barn/model.json. */
const BARN: ObjectSpec = { kind: 'barn', shape: 'box', size: [5.6, 6.8, 6.2], x: 0, z: -14 };

/** Starts beside the Barn or another Landmark at a Tier: the crate is enough to reach the last one of the Level. */
function startAtTier(tier: number, turn = 0, landmark = BARN): Simulation {
  const level = openLevel([{ ...CUBE, z: 4 }, { ...landmark, turn }], { width: 60, depth: 60, tierMass: Array.from({ length: tier - 1 }, () => 0.1) });
  const simulation = start(level);
  drag(simulation, 0, 4, 1.5);
  wait(simulation, 2);
  expect(simulation.state.tier).toBe(tier);
  return simulation;
}

/** The Landmark. */
const landmarkOf = ({ state }: Simulation) => state.objects[1]!;

describe('the Barn', () => {
  test.each([0, 20, 45, 90, 160])('is swallowed at the sixth Tier, turned by %i°', (turn) => {
    const simulation = startAtTier(6, turn);

    drag(simulation, 0, -18, 4);
    wait(simulation, 3);

    expect(landmarkOf(simulation).phase).toBe('swallowed');
  });

  test.each([
    ['from far to its side', 14, 3],
    ['past its corner', 8, 3],
    ['slowly under one side, so that it wedges at a slant', 5, 3],
    ['more slowly still', 3, 6],
  ])('is swallowed when the hole comes %s', (_, aside, seconds) => {
    const simulation = startAtTier(6);

    drag(simulation, aside, -18, 3);
    drag(simulation, -aside, 0, seconds);
    wait(simulation, 4);

    expect(landmarkOf(simulation).phase).toBe('swallowed');
  });

  test.each([0, 45, 90])('is not swallowed at the fifth Tier, turned by %i°, however the hole moves under it', (turn) => {
    const simulation = startAtTier(5, turn);

    drag(simulation, 0, -18, 4);
    wait(simulation, 4);
    for (const [x, z] of [[2, 0], [-4, 0], [2, 2], [0, -4], [0, 2]] as const) drag(simulation, x, z, 1.5);
    wait(simulation, 4);

    expect(landmarkOf(simulation).phase).toBe('standing');
    expect(landmarkOf(simulation).position[1]).toBeGreaterThan(2);
  });

  test('never wedges or topples, whichever way the hole comes at it', () => {
    for (const turn of [0, 15, 45, 90]) {
      for (const [x, z] of [[3, 0], [0, 5], [0, -5], [4, 4], [-6, 3]] as const) {
        for (const seconds of [1.5, 6]) {
          const simulation = startAtTier(6, turn);
          drag(simulation, x * 2.2, -8, 2);
          drag(simulation, x * -1.2, z - 10, 2);
          drag(simulation, -x, -z, seconds);
          wait(simulation, 3);

          expect(landmarkOf(simulation).phase, `turned by ${turn}°, from ${x}, ${z} in ${seconds} s`).toBe('swallowed');
          simulation.free();
        }
      }
    }
  });

  test('drops in within two seconds, even when the hole stops a little to one side of it', () => {
    for (const [x, z] of [[1, 0], [-0.7, 0.7], [0, -1], [0.5, 0.9]] as const) {
      const simulation = startAtTier(6);
      drag(simulation, x, z - 18, 3);
      wait(simulation, 2);

      expect(landmarkOf(simulation).phase, `${x}, ${z} off`).not.toBe('standing');
      simulation.free();
    }
  });

  test('still stands upright after a hole at the fifth Tier has gone back and forth beneath it', () => {
    for (const turn of [0, 45, 90]) {
      for (const [x, z] of [[3, 0], [5, 0], [0, 5], [4, 4]] as const) {
        const simulation = startAtTier(5, turn);
        drag(simulation, x, -18, 3);
        drag(simulation, x * -2, z, 1);
        drag(simulation, x * 3, 8, 1);
        drag(simulation, 0, 10, 2);
        wait(simulation, 3);

        const [tiltX, , tiltZ] = landmarkOf(simulation).rotation;
        expect(Math.hypot(tiltX, tiltZ)).toBeLessThan(0.05);
        expect(landmarkOf(simulation).position[1]).toBeCloseTo(BARN.size[1] / 2, 1);
        simulation.free();
      }
    }
  });

  test('goes down slowly, and does not get stuck on the way', () => {
    const simulation = startAtTier(6);
    drag(simulation, 0, -18, 4);

    // Counts from when it starts to sink until it is gone.
    let sinking = 0;
    const height = BARN.size[1] / 2;
    wait(simulation, 6, () => {
      const { position, phase } = landmarkOf(simulation);
      if (phase !== 'swallowed' && position[1] < height - 0.1) sinking += 1 / 60;
    });

    expect(landmarkOf(simulation).phase).toBe('swallowed');
    expect(sinking).toBeLessThan(3);
  });
});

/** The School bus, with its collision shape from packages/models/models/school-bus/model.json. */
const SCHOOL_BUS: ObjectSpec = { kind: 'school bus', shape: 'box', size: [3.4, 4.4, 7.4], x: 0, z: -14 };

describe('the School bus', () => {
  test.each([0, 30, 45, 90, 135])('is swallowed at the sixth Tier, turned by %i°, whichever way the hole comes', (turn) => {
    for (const [x, z] of [[0, 0], [8, 0], [-5, 3], [3, -4]] as const) {
      const simulation = startAtTier(6, turn, SCHOOL_BUS);
      drag(simulation, x, z - 6, 2);
      drag(simulation, -x, -z - 12, 3);
      wait(simulation, 4);

      expect(landmarkOf(simulation).phase, `from ${x}, ${z}`).toBe('swallowed');
      simulation.free();
    }
  });

  test.each([0, 45, 90])('is not swallowed at the fifth Tier, turned by %i°, however the hole moves under it', (turn) => {
    const simulation = startAtTier(5, turn, SCHOOL_BUS);

    drag(simulation, 0, -18, 4);
    wait(simulation, 4);
    for (const [x, z] of [[2, 0], [-4, 0], [2, 2], [0, -4], [0, 2]] as const) drag(simulation, x, z, 1.5);
    wait(simulation, 4);

    expect(landmarkOf(simulation).phase).toBe('standing');
    // It leans into the hole, and stands on its wheels again once the hole has gone.
    drag(simulation, 0, 18, 2);
    wait(simulation, 3);
    expect(landmarkOf(simulation).position[1]).toBeCloseTo(SCHOOL_BUS.size[1] / 2, 1);
  });

  test('goes down slowly, and does not get stuck on the way', () => {
    const simulation = startAtTier(6, 0, SCHOOL_BUS);
    drag(simulation, 0, -18, 4);
    let sinking = 0;
    wait(simulation, 6, () => {
      const { position, phase } = landmarkOf(simulation);
      if (phase !== 'swallowed' && position[1] < SCHOOL_BUS.size[1] / 2 - 0.1) sinking += 1 / 60;
    });

    expect(landmarkOf(simulation).phase).toBe('swallowed');
    expect(sinking).toBeGreaterThan(0.6);
    expect(sinking).toBeLessThan(3);
  });
});

/** The Fridge, with its collision shape from packages/models/models/fridge/model.json. */
const FRIDGE: ObjectSpec = { kind: 'fridge', shape: 'box', size: [5.4, 7.6, 4.2], x: 0, z: -14 };

describe('the Fridge', () => {
  test.each([0, 30, 45, 90, 135])('is swallowed at the sixth Tier, turned by %i°, whichever way the hole comes', (turn) => {
    for (const [x, z] of [[0, 0], [8, 0], [-5, 3], [3, -4]] as const) {
      const simulation = startAtTier(6, turn, FRIDGE);
      drag(simulation, x, z - 6, 2);
      drag(simulation, -x, -z - 12, 3);
      wait(simulation, 4);

      expect(landmarkOf(simulation).phase, `from ${x}, ${z}`).toBe('swallowed');
      simulation.free();
    }
  });

  test.each([0, 45, 90])('is not swallowed at the fifth Tier, turned by %i°, however the hole moves under it', (turn) => {
    const simulation = startAtTier(5, turn, FRIDGE);

    drag(simulation, 0, -18, 4);
    wait(simulation, 4);
    for (const [x, z] of [[2, 0], [-4, 0], [2, 2], [0, -4], [0, 2]] as const) drag(simulation, x, z, 1.5);
    wait(simulation, 4);

    expect(landmarkOf(simulation).phase).toBe('standing');
    // It is as tall as a house, so it must also be upright once the hole has gone.
    drag(simulation, 0, 18, 2);
    wait(simulation, 3);
    expect(landmarkOf(simulation).position[1]).toBeCloseTo(FRIDGE.size[1] / 2, 1);
  });

  test('goes down slowly, and does not get stuck on the way', () => {
    const simulation = startAtTier(6, 0, FRIDGE);
    drag(simulation, 0, -18, 4);
    let sinking = 0;
    wait(simulation, 6, () => {
      const { position, phase } = landmarkOf(simulation);
      if (phase !== 'swallowed' && position[1] < FRIDGE.size[1] / 2 - 0.1) sinking += 1 / 60;
    });

    expect(landmarkOf(simulation).phase).toBe('swallowed');
    expect(sinking).toBeGreaterThan(0.6);
    expect(sinking).toBeLessThan(3);
  });
});

/** Seconds in which an object falls to the ground from 6 m above it. */
function secondsToFall(spec: ObjectSpec): number {
  const simulation = start(openLevel([{ ...spec, raised: 6, x: 10, z: 10 }], { width: 60, depth: 60 }));
  let ticks = 0;
  while (simulation.state.objects[0]!.position[1] > spec.size[1] / 2 + 0.1) {
    simulation.step();
    ticks += 1;
  }
  return ticks / 60;
}

test('a large object falls more slowly than a small one', () => {
  expect(secondsToFall(BARN)).toBeGreaterThan(1.3 * secondsToFall(CUBE));
});
