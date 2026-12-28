import { describe, expect, test } from 'vitest';
import { findMassProblems, loadLevel, massOf, parseLevel, proveLevel, type LevelDraft, type LevelSpec, type MechanicSettings, type ObjectSpec, type Obstacle, type Simulation } from '../src/index.ts';
import { drag, openLevel, physics, start, swallowed, wait } from './play.ts';

type Settings = Extract<MechanicSettings, { type: 'tide' }>;

/** A dock 30 m wide along the north, with water on both sides of its southern edge at z = -4. */
const TIDE: Settings = {
  type: 'tide', water: [{ x: 0, z: -11, width: 30, depth: 14 }], direction: 0, runs: 6, slack: 1.5, warning: 2, speed: 1.5, heaviest: 20,
};
const BARREL: ObjectSpec = { kind: 'barrel', shape: 'cylinder', size: [0.9, 1.1, 0.9], x: 0, z: -11 };
const CONTAINER: ObjectSpec = { kind: 'container', shape: 'box', size: [3, 2.4, 2], x: 0, z: 6 };
/** Too small to count as steering, but it starts the timer. */
const NUDGE = 1e-6;

function play(objects: readonly ObjectSpec[], changes: Partial<Settings> = {}, level: Partial<LevelSpec> = {}): Simulation {
  const simulation = start(openLevel(objects, { mechanics: [{ ...TIDE, ...changes }], ...level }));
  simulation.step({ x: NUDGE, z: 0 });
  return simulation;
}

function placeOf({ state }: Simulation, index = 0): { x: number; z: number } {
  const { position } = state.objects[index]!;
  return { x: position[0], z: position[2] };
}

describe('something afloat', () => {
  test('drifts with the tide, and drifts back once the tide has turned', () => {
    const simulation = play([BARREL]);
    wait(simulation, 6);
    const { x: furthest } = placeOf(simulation);
    expect(furthest).toBeGreaterThan(5);
    wait(simulation, 1.5);
    const { x: atSlack } = placeOf(simulation);
    wait(simulation, 5);
    const { x: later, z } = placeOf(simulation);
    expect(later).toBeLessThan(atSlack - 4);
    expect(z).toBeCloseTo(BARREL.z, 1);
    wait(simulation, 1 + 1.5 + 5);
    expect(placeOf(simulation).x).toBeGreaterThan(later + 3);
  });

  test.each([[0, 1, 0], [90, 0, 1], [180, -1, 0], [-90, 0, -1], [45, Math.SQRT1_2, Math.SQRT1_2]])('drifts the way that the tide runs, at %i°', (direction, x, z) => {
    const simulation = play([BARREL], { direction });
    wait(simulation, 3);
    const at = placeOf(simulation);
    const [offX, offZ] = [at.x - BARREL.x, at.z - BARREL.z];
    expect(offX * x + offZ * z).toBeGreaterThan(2.5);
    expect(Math.abs(offX * z - offZ * x)).toBeLessThan(0.1);
  });

  test('drifts more slowly the heavier it is, and not at all when it is too heavy', () => {
    const sizes = [0.6, 1.2, 1.8, 2.4, 2.8];
    const distances = sizes.map((size) => {
      const simulation = play([{ kind: 'crate', shape: 'box', size: [size, size, size], x: -8, z: -11 }]);
      wait(simulation, 4);
      return placeOf(simulation).x + 8;
    });
    expect(distances).toEqual(distances.toSorted((a, b) => b - a));
    expect(distances[0]).toBeGreaterThan(4);
    expect(distances.at(-1)).toBeCloseTo(0, 2);
  });

  test('stays upright, however tall it is', () => {
    const simulation = play([{ kind: 'buoy', shape: 'cylinder', size: [0.9, 3, 0.9], x: 0, z: -11 }], { speed: 4 });
    wait(simulation, 20);
    expect(simulation.state.objects[0]!.position[1]).toBeCloseTo(1.5, 1);
  });

  test('can drift into a waiting hole', () => {
    const simulation = play([{ ...BARREL, x: -5 }]);
    drag(simulation, 0, -11, 1.5);
    wait(simulation, 5);
    expect(swallowed(simulation)).toBe(1);
  });
});

describe('the dock', () => {
  test('is out of the tide, for heavy and light objects alike', () => {
    const dock = [CONTAINER, { ...BARREL, x: 4, z: 0 }, { ...BARREL, x: -4, z: -3.4 }];
    const simulation = play([...dock, BARREL]);
    const starts = dock.map((_, index) => placeOf(simulation, index));
    wait(simulation, 30);
    dock.forEach((_, index) => {
      expect(placeOf(simulation, index).x).toBeCloseTo(starts[index]!.x, 2);
      expect(placeOf(simulation, index).z).toBeCloseTo(starts[index]!.z, 2);
    });
    expect(simulation.state.tide!.afloat).toEqual([3]);
  });

  test('keeps in the water whatever floats, also a crowd that the tide pushes against it', () => {
    const crowd = Array.from({ length: 24 }, (_, index) => ({ ...BARREL, x: -6 + (index % 8) * 1.7, z: -14 + Math.floor(index / 8) * 2 }));
    const boat: ObjectSpec = { kind: 'boat', shape: 'box', size: [1.4, 1, 3.4], x: 0, z: -8, turn: 30 };
    const simulation = play([...crowd, boat], { direction: 90, runs: 12, speed: 3 });
    wait(simulation, 13);
    for (const { spec: { kind }, position: [x, y, z] } of simulation.state.objects.slice(0, 25)) {
      expect(z, kind).toBeLessThan(-4 - 0.3);
      expect(Math.abs(x), kind).toBeLessThan(15);
      expect(y, kind).toBeLessThan(0.7);
    }
    // The boat's bow is not over the dock either.
    expect(placeOf(simulation, 24).z).toBeLessThan(-4 - 1.2);
    wait(simulation, 13);
    // It takes them all the other way.
    for (const { position: [, , z] } of simulation.state.objects.slice(0, 24)) expect(z).toBeLessThan(-10);
    simulation.free();
  });

  test('takes back what a boat squeezes right over the bank', () => {
    const boat: ObjectSpec = { kind: 'boat', shape: 'box', size: [4, 1.5, 2], x: 0, z: -11 };
    const simulation = play([boat, { ...BARREL, z: -6 }], { direction: 90, runs: 10, speed: 3 });
    let furthest = -Infinity;
    for (let tick = 0; tick < 10 * 60; tick += 1) {
      simulation.step({ x: 0, z: 0 });
      furthest = Math.max(furthest, placeOf(simulation, 1).z);
    }
    expect(furthest).toBeGreaterThan(-4);
    wait(simulation, 8);
    expect(placeOf(simulation, 1).z).toBeLessThan(-6);
    simulation.free();
  });
});

test('two stretches of water that touch are one', () => {
  const water = [{ x: -5, z: -11, width: 10, depth: 6 }, { x: 5, z: -11, width: 10, depth: 6 }];
  const simulation = play([{ ...BARREL, x: -3 }], { water });
  wait(simulation, 5);
  expect(placeOf(simulation).x).toBeGreaterThan(2);
});

describe('the pattern', () => {
  test('waits for the first drag, and shows until then which way the tide will run', () => {
    const simulation = start(openLevel([BARREL], { mechanics: [TIDE] }));
    wait(simulation, 3);
    expect(simulation.state.tide).toMatchObject({ x: 1, z: 0, strength: 0, turning: 0 });
    expect(placeOf(simulation).x).toBeCloseTo(0, 3);
    simulation.step({ x: NUDGE, z: 0 });
    wait(simulation, 1);
    expect(simulation.state.tide!.strength).toBe(1);
  });

  test('warns before every turn, while the tide still runs the old way', () => {
    const simulation = play([]);
    const turns: { warned: number; way: number; next: number }[] = [];
    let last = simulation.state.tide!;
    let warned = 0;
    wait(simulation, 40, () => {
      const now = simulation.state.tide!;
      if (now.turning > 0 && last.turning === 0) {
        warned = now.turning;
        expect(now.strength).toBe(1);
        expect(now.x).toBe(last.x);
      }
      if (now.turning === 0 && last.turning > 0) turns.push({ warned, way: now.x, next: last.x });
      // It never runs the other way without still water before it.
      if (now.x !== last.x) expect(now.strength).toBe(0);
      last = now;
    });
    expect(turns.length).toBe(5);
    expect(turns.map(({ way }) => way)).toEqual([-1, 1, -1, 1, -1]);
    for (const turn of turns) {
      expect(turn.warned).toBeCloseTo(TIDE.warning + TIDE.slack, 1);
      expect(turn.next).toBe(turn.way);
    }
  });
});

const wall = (x: number, z: number, length: number, turn = 0): Obstacle => ({ type: 'wall', x, z, length, turn, look: 'stone' });

describe('a floating Target can always be reached', () => {
  test('beside walls, even at the last Tier', () => {
    const objects = [-9, -7, -5].flatMap((x) => [-13, -11, -9].map((z) => ({ ...BARREL, x, z })));
    const simulation = start(openLevel(objects, {
      mechanics: [{ ...TIDE, water: [{ x: 0, z: -11, width: 58, depth: 14 }], runs: 20, speed: 3 }], obstacles: [wall(6, -11, 14, 90)], tierMass: [0.1, 0.1, 0.1, 0.1, 0.1], width: 60, depth: 60,
    }));
    simulation.step({ x: NUDGE, z: 0 });
    wait(simulation, 18);
    const margin = (1 - Math.SQRT1_2) * 1.35 ** 5;
    objects.forEach((_, index) => expect(6 - 0.2 - placeOf(simulation, index).x, `barrel ${index}`).toBeGreaterThan(margin));
    simulation.free();
  });

  test('at the edge of the Level, in a corner that the tide runs into', () => {
    const water = [{ x: 0, z: 0, width: 60, depth: 60 }];
    const simulation = play([], { water, direction: 45, runs: 30, speed: 4 }, { objects: [{ ...BARREL, x: 12, z: 12 }], targets: ['barrel'] });
    wait(simulation, 10);
    const at = placeOf(simulation);
    expect(at.x).toBeGreaterThan(18);
    expect(at.x).toBeLessThan(20 - 0.45);
    drag(simulation, 19, 19, 5);
    wait(simulation, 2);
    expect(simulation.state.result).toBe('cleared');
  });
});

const TEST_LEVEL: LevelDraft = {
  version: 1,
  world: 'testing ground',
  seed: 5,
  timeLimit: 60,
  tierMass: [5],
  objects: {
    barrel: { shape: 'cylinder', size: [0.9, 1.1, 0.9], material: 'wood' },
    boat: { shape: 'box', size: [1.4, 1, 2.2], material: 'wood' },
    container: { shape: 'box', size: [3, 2.4, 2], material: 'metal' },
  },
  targets: ['barrel', 'boat'],
  mechanics: [{ type: 'tide', water: [{ x: 0, z: -9, width: 28, depth: 12 }], runs: 6, speed: 1.5 }],
  layout: {
    width: 30,
    depth: 30,
    placements: [
      ...Array.from({ length: 8 }, (_, index) => ({ kind: 'barrel', x: -9 + index * 2.6, z: -6 })),
      ...Array.from({ length: 8 }, (_, index) => ({ kind: 'barrel', x: -9 + index * 2.6, z: 7 })),
      { kind: 'boat', x: -6, z: -11 },
      { kind: 'boat', x: 6, z: -10, turn: 90 },
      { kind: 'container', x: 9, z: 3 },
    ],
  },
};

describe('in a Level file', () => {
  test('the Bot can clear a Level that uses it', () => {
    const level = loadLevel(parseLevel(TEST_LEVEL));
    expect(findMassProblems(level)).toEqual([]);
    expect(level.objects.filter(({ kind }) => kind !== 'container').every((each) => massOf(each) < 30)).toBe(true);
    expect(proveLevel(physics, level, TEST_LEVEL.seed)).toMatchObject({ passed: true });
  });

  const its = TEST_LEVEL.mechanics![0]! as Extract<NonNullable<LevelDraft['mechanics']>[number], { type: 'tide' }>;
  const pool = its.water[0]!;
  test.each([
    ['a second tide', [its, its], 'a Level can have only one tide'],
    ['a warning as long as the tide', [{ ...its, warning: 7 }], 'must be less than the 6 seconds'],
    ['water outside the Level', [{ ...its, water: [pool, { ...pool, z: 40 }] }], 'is outside the Level'],
    ['something half on the dock', [{ ...its, water: [{ ...pool, z: -12.2 }] }], 'partly in the water'],
    ['a tide without water', [{ ...its, water: [] }], 'at least one stretch of water'],
  ] as const)('%s is refused', (_, mechanics, message) => {
    expect(() => parseLevel({ ...TEST_LEVEL, mechanics })).toThrow(message);
  });

  test('something on top of what floats is refused, because it would slide off', () => {
    const placements = [...TEST_LEVEL.layout.placements, { kind: 'barrel', x: -6, z: -11, raised: 1 }];
    expect(() => parseLevel({ ...TEST_LEVEL, layout: { ...TEST_LEVEL.layout, placements } })).toThrow('because the "barrel" is afloat');
  });
});
