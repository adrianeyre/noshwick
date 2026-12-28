import { describe, expect, test } from 'vitest';
import { findMassProblems, loadLevel, parseLevel, proveLevel, type LevelDraft, type LevelSpec, type MechanicSettings, type ObjectSpec, type Simulation } from '../src/index.ts';
import { CUBE, drag, openLevel, physics, start, swallowed, wait } from './play.ts';

type Heat = Extract<MechanicSettings, { type: 'heat' }>;

/** Small enough for the first hole, once it is cool. */
const PAN: ObjectSpec = { kind: 'pan', shape: 'box', size: [1.2, 0.6, 0.9], x: 0, z: -5 };
const HEAT: Heat = { type: 'heat', kinds: ['pan'], first: 1, warning: 2, hot: 4, cool: 5, stagger: 0, scale: 0.6, seconds: 3 };
/** Too small to count as steering, but it starts the timer. */
const NUDGE = 1e-6;

function play(objects: readonly ObjectSpec[] = [PAN], changes: Partial<Heat> = {}, level: Partial<LevelSpec> = {}): Simulation {
  const simulation = start(openLevel(objects, { mechanics: [{ ...HEAT, ...changes }], ...level }));
  simulation.step({ x: NUDGE, z: 0 });
  return simulation;
}

const phases = ({ state }: Simulation) => state.heated.map(({ phase }) => phase);

describe('heating and cooling', () => {
  test('waits for the first drag, as the timer does', () => {
    const simulation = start(openLevel([PAN], { mechanics: [HEAT] }));
    wait(simulation, 10);
    expect(phases(simulation)).toEqual(['cool']);
    simulation.step({ x: NUDGE, z: 0 });
    wait(simulation, 1.1);
    expect(phases(simulation)).toEqual(['warning']);
  });

  test('repeats, always with the whole warning before it is hot', () => {
    const simulation = play();
    const seen: { phase: string; seconds: number }[] = [];
    wait(simulation, 33.5, () => {
      const [phase] = phases(simulation) as [string];
      if (seen.at(-1)?.phase !== phase) seen.push({ phase, seconds: 0 });
      seen.at(-1)!.seconds += 1 / 60;
    });

    expect(seen.map(({ phase }) => phase)).toEqual(['cool', 'warning', 'hot', 'cool', 'warning', 'hot', 'cool', 'warning', 'hot', 'cool']);
    for (const { phase, seconds } of seen.slice(1, -1)) expect(seconds).toBeCloseTo(HEAT[phase as 'cool' | 'warning' | 'hot'], 1);
  });

  test('says how long each phase still lasts', () => {
    const simulation = play();
    wait(simulation, 2);
    expect(simulation.state.heated[0]).toMatchObject({ object: 0, phase: 'warning' });
    expect(simulation.state.heated[0]!.left).toBeCloseTo(1, 1);
    expect(simulation.state.heated[0]!.share).toBeCloseTo(0.5, 1);
  });

  test('can go from one to the next instead of all together', () => {
    const pans = [-6, 0, 6].map((x) => ({ ...PAN, x }));
    const together = play(pans);
    wait(together, 1.5);
    expect(phases(together)).toEqual(['warning', 'warning', 'warning']);
    const inTurn = play(pans, { stagger: 2 });
    wait(inTurn, 3.5);
    expect(phases(inTurn)).toEqual(['hot', 'warning', 'cool']);
  });

  test('leaves other kinds alone', () => {
    const simulation = play([PAN, { ...CUBE, x: 6 }]);
    wait(simulation, 4);
    expect(simulation.state.heated.map(({ object }) => object)).toEqual([0]);
  });
});

/** Puts the rim just under the pan, with the middle of the hole still too far away for it to fall in. */
function touch(simulation: Simulation): void {
  drag(simulation, 0, -3.8, 0.6);
  wait(simulation, 0.3);
}

describe('a hole that touches a pan', () => {
  test('Shrinks while it is hot, and is back at its Tier a few seconds later', () => {
    const simulation = play();
    wait(simulation, 3.2);
    const { radius } = simulation.state.hole;
    touch(simulation);
    drag(simulation, 0, 3, 0.5);
    expect(simulation.state.burns).toBe(1);
    expect(simulation.state.hole.radius).toBeCloseTo(radius * HEAT.scale, 1);
    expect(simulation.state.shrinkLeft).toBeGreaterThan(2);
    wait(simulation, HEAT.seconds + 0.6);
    expect(simulation.state.shrinkLeft).toBe(0);
    expect(simulation.state.hole.radius).toBeCloseTo(radius, 5);
    expect(simulation.state.tier).toBe(1);
  });

  test.each([['before it warns', 0], ['during the warning', 1.3], ['once it has cooled', 7.3]])('keeps its width %s', (_, seconds) => {
    const simulation = play();
    wait(simulation, seconds);
    touch(simulation);
    expect(simulation.state.burns).toBe(0);
    expect(simulation.state.shrinkLeft).toBe(0);
  });

  test('is burnt no further by staying, only for longer', () => {
    const simulation = play([{ ...PAN, size: [4, 0.6, 4] }]);
    drag(simulation, 0, -3, 1);
    let least = Infinity;
    wait(simulation, 6, () => (least = Math.min(least, simulation.state.hole.radius)));
    expect(least).toBeCloseTo(HEAT.scale, 2);
    // The pan was hot until 7 s after the first drag, and the Shrink lasts 3 s from then.
    wait(simulation, 1.5);
    expect(simulation.state.shrinkLeft).toBeGreaterThan(0.5);
    wait(simulation, 3);
    expect(simulation.state.hole.radius).toBeCloseTo(1, 2);
  });

  test('is as much narrower, and for as long, as the Level says', () => {
    const simulation = play([PAN], { scale: 0.8, seconds: 1 });
    wait(simulation, 3.2);
    touch(simulation);
    drag(simulation, 0, 3, 0.4);
    expect(simulation.state.hole.radius).toBeCloseTo(0.8, 1);
    wait(simulation, 1.2);
    expect(simulation.state.hole.radius).toBeCloseTo(1, 2);
  });

  test('measures to the side of the pan, however it is turned', () => {
    const long: ObjectSpec = { ...PAN, size: [6, 0.6, 0.8], z: -4 };
    // Lengthways it reaches the hole, and across it doesn't.
    for (const [turn, burns] of [[90, 1], [0, 0]] as const) {
      const simulation = play([{ ...long, turn }]);
      drag(simulation, 0, -1.2, 0.5);
      wait(simulation, 4);
      expect(simulation.state.burns, `turned by ${turn}°`).toBe(burns);
    }
  });
});

test('a cool pan can be swallowed if it fits, and then no longer heats up', () => {
  const simulation = play([PAN], { first: 6 });
  drag(simulation, 0, -5, 1.5);
  wait(simulation, 2);
  expect(swallowed(simulation)).toBe(1);
  expect(simulation.state.heated).toEqual([]);
  wait(simulation, 8);
  expect(simulation.state.burns).toBe(0);
});

test('a cool pan that is too large stays where it is', () => {
  const simulation = play([{ ...PAN, size: [3, 0.8, 3] }], { first: 6 });
  drag(simulation, 0, -5, 1.5);
  wait(simulation, 2);
  expect(swallowed(simulation)).toBe(0);
});

const pan: LevelDraft['objects'][string] = { shape: 'box', size: [1.2, 0.6, 0.9], material: 'metal' };
const plate: LevelDraft['objects'][string] = { shape: 'cylinder', size: [0.9, 0.4, 0.9], material: 'stone' };
const table: LevelDraft['objects'][string] = { shape: 'box', size: [2, 1.2, 1.4], material: 'wood' };

/** Pans between the start and nearly everything else, and a Target that needs the second Tier. */
const TEST_LEVEL: LevelDraft = {
  version: 1,
  world: 'testing ground',
  seed: 5,
  timeLimit: 60,
  tierMass: [3.5],
  objects: { pan, plate, table },
  targets: ['table'],
  mechanics: [{ type: 'heat', kinds: ['pan'], first: 2, hot: 4, cool: 5, stagger: 0.5 }],
  layout: {
    width: 26,
    depth: 26,
    placements: [
      ...Array.from({ length: 8 }, (_, index) => ({ kind: 'pan', x: -10.5 + index * 3, z: -4 })),
      ...Array.from({ length: 16 }, (_, index) => ({ kind: 'plate', x: -9 + (index % 8) * 2.5, z: index < 8 ? -7 : -10 })),
      { kind: 'table', x: 0, z: 9 },
      { kind: 'table', x: 8, z: -8.5 },
    ],
  },
};

describe('in a Level file', () => {
  test('the Bot can clear a Level that uses it', () => {
    const level = loadLevel(parseLevel(TEST_LEVEL));
    expect(findMassProblems(level)).toEqual([]);
    expect(proveLevel(physics, level, TEST_LEVEL.seed)).toMatchObject({ passed: true });
  });

  test.each([
    ['a kind that the Level does not have', [{ type: 'heat', kinds: ['wok'], first: 2, hot: 4, cool: 5 }], '"wok" is not one of this Level\'s objects'],
    ['a kind that already heats up', [{ type: 'heat', kinds: ['pan'], first: 2, hot: 4, cool: 5 }, { type: 'heat', kinds: ['pan'], first: 3, hot: 4, cool: 5 }], '"pan" already heats up'],
    ['a warning that is too short to see', [{ type: 'heat', kinds: ['pan'], first: 2, warning: 0.5, hot: 4, cool: 5 }], 'warning'],
    ['nothing that heats up', [{ type: 'heat', kinds: [], first: 2, hot: 4, cool: 5 }], 'must name at least one kind'],
  ] as const)('%s is refused', (_, mechanics, message) => {
    expect(() => parseLevel({ ...TEST_LEVEL, mechanics })).toThrow(message);
  });
});
