import { describe, expect, test } from 'vitest';
import { loadLevel, parseLevel, proveLevel, runBot, Simulation, type LevelSpec, type ObjectSpec } from '../src/index.ts';
import { Bot } from '../src/bot.ts';
import { CUBE, openLevel, physics, wait } from './play.ts';
import { createTown } from './town.ts';

const EASY = openLevel([], { objects: [CUBE, { ...CUBE, x: 4 }, { ...CUBE, x: -4, z: 3 }], targets: ['crate'], timeLimit: 30 });
/** The nearest crate is further away than the hole can go in a second. */
const IMPOSSIBLE: LevelSpec = { ...EASY, timeLimit: 1 };

describe('proving a Level', () => {
  test('an easy Level passes, with five different attempts', () => {
    const { passed, runs } = proveLevel(physics, EASY, 10);

    expect(passed).toBe(true);
    expect(runs.map(({ seed }) => seed)).toEqual([10, 11, 12, 13, 14]);
    for (const run of runs) expect(run).toMatchObject({ result: 'cleared', stars: 3, counts: true });
    expect(new Set(runs.map(({ timeLeft }) => timeLeft)).size).toBeGreaterThan(1);
  });

  test('an impossible Level fails, and reports the seed of each failed run', () => {
    const { passed, runs } = proveLevel(physics, IMPOSSIBLE, 1);

    expect(passed).toBe(false);
    expect(runs).toEqual([1, 2, 3, 4, 5].map((seed) => ({ seed, result: 'failed', timeLeft: 0, stars: 0, tier: 1, counts: false })));
  });

  test('a run can be repeated from its seed', () => {
    const { runs } = proveLevel(physics, EASY, 1);

    expect(runBot(physics, EASY, runs[3]!.seed)).toEqual(runs[3]);
  });

  test('a clear needs a tenth of the time left to count', () => {
    const { timeLeft } = runBot(physics, EASY, 1);
    const taken = EASY.timeLimit - timeLeft;

    // Nothing but the time limit changes, so the Bot takes exactly as long.
    const withShareLeft = (share: number) => runBot(physics, { ...EASY, timeLimit: taken / (1 - share) }, 1);
    expect(withShareLeft(0.12)).toMatchObject({ result: 'cleared', counts: true });
    expect(withShareLeft(0.08)).toMatchObject({ result: 'cleared', counts: false });
  });

  test('the last possible seed is followed by the first', () => {
    const { runs } = proveLevel(physics, IMPOSSIBLE, 4_294_967_294);

    expect(runs.map(({ seed }) => seed)).toEqual([4_294_967_294, 4_294_967_295, 0, 1, 2]);
  });
});

test('the Bot grows through six Tiers to reach a Target that is too large at first', () => {
  expect(runBot(physics, createTown(), 1)).toMatchObject({ result: 'cleared', tier: 6 });
}, 30_000);

test('the Bot tips in a pole that is longer than the hole is wide', () => {
  const pole: ObjectSpec = { kind: 'pole', shape: 'cylinder', size: [0.35, 3, 0.35], onItsSide: true, turn: 35, x: 3, z: -6 };

  expect(proveLevel(physics, openLevel([], { objects: [pole], targets: ['pole'] }), 1).passed).toBe(true);
});

test('a Level that has nothing the Bot can swallow still ends', () => {
  const wall: ObjectSpec = { kind: 'wall', shape: 'box', size: [6, 3, 6], x: 0, z: -9 };

  expect(runBot(physics, openLevel([], { objects: [wall], targets: ['wall'], timeLimit: 5 }), 1).result).toBe('failed');
});

test('the Bot only drags, no faster than a player could, and never touches the simulation', () => {
  const simulation = new Simulation(physics, EASY, 1);
  const bot = new Bot(EASY, 1);
  const { state } = simulation;

  for (let step = 0; step < 60; step += 1) {
    // The state is a frozen copy, so this is all that the Bot is given and all that it gives back.
    const drag = bot.steer({ ...state, tick: step });
    expect(Object.keys(drag)).toEqual(['x', 'z']);
    expect(Math.hypot(drag.x, drag.z)).toBeLessThan(0.1);
  }

  expect(simulation.state).toBe(state);
  wait(simulation, 1);
  expect(simulation.state.hole).toMatchObject({ x: 0, z: 0 });
});

test('Power-ups in a Level file make no difference to the Bot', () => {
  const file = {
    version: 1,
    world: 'city',
    seed: 1,
    timeLimit: 30,
    tierMass: [],
    objects: { crate: { shape: 'box', size: [1, 1, 1], material: 'wood' } },
    targets: ['crate'],
    layout: { width: 20, depth: 20, placements: [{ kind: 'crate', x: 4, z: 4 }, { kind: 'crate', x: -4, z: 2 }] },
  };
  const without = loadLevel(parseLevel(file));
  const withThem = loadLevel(parseLevel({ ...file, powerUps: [{ type: 'magnet', x: 0, z: 2 }, { type: 'freeze', x: 2, z: 0 }] }));

  expect(proveLevel(physics, withThem, 1)).toEqual(proveLevel(physics, without, 1));
});
