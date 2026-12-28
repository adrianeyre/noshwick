import { describe, expect, test } from 'vitest';
import type { ObjectSpec, Simulation } from '../src/index.ts';
import { belt, CUBE, drag, openLevel, start, wait } from './play.ts';

/** The Giant robot, with its collision shape from packages/models/models/giant-robot/model.json. */
const ROBOT: ObjectSpec = { kind: 'giant robot', shape: 'box', size: [6, 9.1, 3.5], x: 0, z: -16 };
const MIDDLE = ROBOT.size[1] / 2;
/** A belt goes round the Giant robot, as in the Finale. */
const LOOP = belt([[-9.5, -24], [9.5, -24], [9.5, -8], [-9.5, -8]], { closed: true, corner: 5, speed: 2.2 });

/** Starts south of the Giant robot at a Tier: the crate is enough to reach the last one of the Level. */
function startAtTier(tier: number, turn = 0): Simulation {
  const tierMass = Array.from({ length: tier - 1 }, () => 0.1);
  const simulation = start(openLevel([{ ...CUBE, z: 4 }, { ...ROBOT, turn }], { width: 60, depth: 60, tierMass, mechanics: [LOOP] }));
  drag(simulation, 0, 4, 1.5);
  wait(simulation, 2);
  expect(simulation.state.tier).toBe(tier);
  return simulation;
}

const robot = ({ state }: Simulation) => state.objects[1]!;

/** How far it leans, from 0 for upright to 1 for lying down. */
function lean(simulation: Simulation): number {
  const [x, , z] = robot(simulation).rotation;
  return Math.hypot(x, z);
}

describe('the Giant robot inside its loop of belt', () => {
  test.each([0, 20, 45, 90])('is swallowed at the sixth Tier, turned by %i°', (turn) => {
    const simulation = startAtTier(6, turn);

    drag(simulation, 0, -20, 4);
    wait(simulation, 5);

    expect(robot(simulation).phase).toBe('swallowed');
  });

  test('is swallowed by a hole that stops as far off its middle as the Bot ever does', () => {
    for (const [x, z] of [[0.6, 0], [0, 0.6], [-0.45, 0.45], [0.45, -0.45]] as const) {
      const simulation = startAtTier(6);
      drag(simulation, x, z - 20, 4);
      wait(simulation, 6);

      expect(robot(simulation).phase, `${x}, ${z} off its middle`).toBe('swallowed');
      simulation.free();
    }
  });

  test('never sticks, whichever way the hole comes at it', () => {
    for (const turn of [0, 30, 45]) {
      for (const [x, z] of [[4, 0], [0, 6], [0, -6], [5, 5], [-7, 3]] as const) {
        for (const seconds of [1.5, 6]) {
          const simulation = startAtTier(6, turn);
          drag(simulation, x * 2.2, -8, 2);
          drag(simulation, x * -1.2, z - 12, 2);
          drag(simulation, -x, -z, seconds);
          wait(simulation, 5);

          expect(robot(simulation).phase, `turned by ${turn}°, from ${x}, ${z} in ${seconds} s`).toBe('swallowed');
          simulation.free();
        }
      }
    }
  });

  test.each([0, 45, 90])('is not swallowed at the fifth Tier, turned by %i°, however the hole moves under it', (turn) => {
    const simulation = startAtTier(5, turn);

    drag(simulation, 0, -20, 4);
    wait(simulation, 4);
    for (const [x, z] of [[2, 0], [-4, 0], [2, 2], [0, -4], [0, 2]] as const) drag(simulation, x, z, 1.5);
    drag(simulation, 0, 14, 3);
    wait(simulation, 4);

    expect(robot(simulation).phase).toBe('standing');
    expect(robot(simulation).position[1]).toBeCloseTo(MIDDLE, 0);
    expect(lean(simulation)).toBeLessThan(0.05);
  });

  test('goes down heavily: slowly enough to watch, upright, and without stopping on the way', () => {
    const simulation = startAtTier(6);
    drag(simulation, 0, -20, 4);

    let sinking = 0;
    let mostLean = 0;
    wait(simulation, 8, () => {
      const { position, phase } = robot(simulation);
      if (phase === 'swallowed' || position[1] > MIDDLE - 0.1) return;
      sinking += 1 / 60;
      mostLean = Math.max(mostLean, lean(simulation));
    });

    expect(robot(simulation).phase).toBe('swallowed');
    // Falling freely through its own height would take 1.4 s.
    expect(sinking).toBeGreaterThan(0.9);
    expect(sinking).toBeLessThan(3);
    expect(mostLean).toBeLessThan(0.2);
  });
});
