import { describe, expect, test } from 'vitest';
import type { ObjectSpec, Simulation } from '../src/index.ts';
import { CUBE, drag, openLevel, start, wait } from './play.ts';

/** The Stone Age camp's Landmark, with its collision shape from packages/models/models/stone-circle/model.json. */
const STONE_CIRCLE: ObjectSpec = { kind: 'stone circle', shape: 'cylinder', size: [7.4, 3.9, 7.4], x: 0, z: -14 };
const MIDDLE = STONE_CIRCLE.size[1] / 2;

/** Starts south of the Stone circle at a Tier: the crate is enough to reach the last one of the Level. */
function startAtTier(tier: number, turn = 0): Simulation {
  const tierMass = Array.from({ length: tier - 1 }, () => 0.1);
  const simulation = start(openLevel([{ ...CUBE, z: 4 }, { ...STONE_CIRCLE, turn }], { width: 60, depth: 60, tierMass }));
  drag(simulation, 0, 4, 1.5);
  wait(simulation, 2);
  expect(simulation.state.tier).toBe(tier);
  return simulation;
}

const stoneCircle = ({ state }: Simulation) => state.objects[1]!;

/** How far it leans, from 0 for upright to 1 for lying down. */
function lean(simulation: Simulation): number {
  const [x, , z] = stoneCircle(simulation).rotation;
  return Math.hypot(x, z);
}

describe('the Stone circle', () => {
  test.each([0, 20, 45, 90])('is swallowed at the sixth Tier, turned by %i°', (turn) => {
    const simulation = startAtTier(6, turn);

    drag(simulation, 0, -18, 4);
    wait(simulation, 4);

    expect(stoneCircle(simulation).phase).toBe('swallowed');
  });

  test('is swallowed by a hole that stops as far off its middle as the Bot ever does', () => {
    for (const [x, z] of [[0.6, 0], [0, 0.6], [-0.45, 0.45], [0.45, -0.45]] as const) {
      const simulation = startAtTier(6);
      drag(simulation, x, z - 18, 4);
      wait(simulation, 5);

      expect(stoneCircle(simulation).phase, `${x}, ${z} off its middle`).toBe('swallowed');
      simulation.free();
    }
  });

  test('never sticks, whichever way the hole comes at it', () => {
    for (const turn of [0, 30, 45]) {
      for (const [x, z] of [[4, 0], [0, 6], [0, -6], [5, 5], [-7, 3]] as const) {
        for (const seconds of [1.5, 6]) {
          const simulation = startAtTier(6, turn);
          drag(simulation, x * 2.2, -8, 2);
          drag(simulation, x * -1.2, z - 10, 2);
          drag(simulation, -x, -z, seconds);
          wait(simulation, 4);

          expect(stoneCircle(simulation).phase, `turned by ${turn}°, from ${x}, ${z} in ${seconds} s`).toBe('swallowed');
          simulation.free();
        }
      }
    }
  });

  test.each([0, 45, 90])('is not swallowed at the fifth Tier, turned by %i°, however the hole moves under it', (turn) => {
    const simulation = startAtTier(5, turn);

    drag(simulation, 0, -18, 4);
    wait(simulation, 4);
    for (const [x, z] of [[2, 0], [-4, 0], [2, 2], [0, -4], [0, 2]] as const) drag(simulation, x, z, 1.5);
    drag(simulation, 0, 14, 3);
    wait(simulation, 4);

    expect(stoneCircle(simulation).phase).toBe('standing');
    expect(stoneCircle(simulation).position[1]).toBeCloseTo(MIDDLE, 0);
    expect(lean(simulation)).toBeLessThan(0.05);
  });

  test('goes down heavily: slowly enough to watch, upright, and without stopping on the way', () => {
    const simulation = startAtTier(6);
    drag(simulation, 0, -18, 4);

    let sinking = 0;
    let mostLean = 0;
    wait(simulation, 8, () => {
      const { position, phase } = stoneCircle(simulation);
      if (phase === 'swallowed' || position[1] > MIDDLE - 0.1) return;
      sinking += 1 / 60;
      mostLean = Math.max(mostLean, lean(simulation));
    });

    expect(stoneCircle(simulation).phase).toBe('swallowed');
    // It is low, so it falls for less time than other Landmarks. The game also shows the last fall in slow motion.
    expect(sinking).toBeGreaterThan(0.75);
    expect(sinking).toBeLessThan(3);
    expect(mostLean).toBeLessThan(0.2);
  });
});
