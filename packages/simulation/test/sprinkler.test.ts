import { describe, expect, test } from 'vitest';
import { findMassProblems, loadLevel, massOf, parseLevel, proveLevel, type LevelDraft, type LevelSpec, type MechanicSettings, type ObjectSpec, type Obstacle, type Simulation } from '../src/index.ts';
import { washSpeed } from '../src/mechanics/water.ts';
import { drag, openLevel, physics, start, swallowed, wait } from './play.ts';

type Settings = Extract<MechanicSettings, { type: 'sprinkler' }>;

/** Sprays east, along x, because it is turned by 90°. */
const HEAD: ObjectSpec = { kind: 'sprinkler', shape: 'cylinder', size: [2, 1, 2], x: 0, z: -8, turn: 90 };
const POT: ObjectSpec = { kind: 'pot', shape: 'cylinder', size: [0.9, 1, 0.9], x: 3, z: -8 };
const WATER: Settings = {
  type: 'sprinkler', kinds: ['sprinkler'], reach: 8, spread: 16, jets: 1, sweep: 0, turning: 30, on: 5, off: 0, stagger: 0, speed: 2, heaviest: 10,
};
/** Too small to count as steering, but it starts the timer. */
const NUDGE = 1e-6;

function play(objects: readonly ObjectSpec[], changes: Partial<Settings> = {}, level: Partial<LevelSpec> = {}): Simulation {
  const simulation = start(openLevel([HEAD, ...objects], { mechanics: [{ ...WATER, ...changes }], ...level }));
  simulation.step({ x: NUDGE, z: 0 });
  return simulation;
}

/** How far an object is from where it was placed. */
function moved({ state }: Simulation, index: number): { x: number; z: number } {
  const { position, spec } = state.objects[index]!;
  return { x: position[0] - spec.x, z: position[2] - spec.z };
}

const sprinkler = ({ state }: Simulation) => state.sprinklers[0]!;

describe('an object in a jet', () => {
  test.each([[0, 0, 1], [90, 1, 0], [180, 0, -1], [-90, -1, 0], [45, Math.SQRT1_2, Math.SQRT1_2]])('is pushed the way that the water goes, from a sprinkler turned by %i°', (turn, x, z) => {
    const simulation = start(openLevel([{ ...HEAD, turn }, { ...POT, x: x * 3, z: z * 3 - 8 }], { mechanics: [WATER] }));
    simulation.step({ x: NUDGE, z: 0 });
    wait(simulation, 1.5);
    const way = moved(simulation, 1);

    expect(way.x * x + way.z * z).toBeGreaterThan(1.5);
    expect(Math.abs(way.x * z - way.z * x)).toBeLessThan(0.1);
  });

  test('stops soon after it leaves the water, just beyond the end of the jet', () => {
    const simulation = play([POT]);
    wait(simulation, 12);
    const { x } = moved(simulation, 1);
    wait(simulation, 2);

    expect(x + POT.x).toBeGreaterThan(WATER.reach - 0.5);
    expect(x + POT.x).toBeLessThan(WATER.reach + 1.3);
    expect(moved(simulation, 1).x).toBeCloseTo(x, 2);
  });

  test('is left alone beside the jet, behind the sprinkler and beyond its reach', () => {
    const simulation = play([{ ...POT, x: 3, z: -5 }, { ...POT, x: -3 }, { ...POT, x: 9.5 }]);
    wait(simulation, 3);

    for (const index of [1, 2, 3]) expect(Math.hypot(moved(simulation, index).x, moved(simulation, index).z)).toBeLessThan(0.05);
  });

  test('stays upright, however tall it is', () => {
    const simulation = play([{ kind: 'post', shape: 'box', size: [0.5, 2.5, 0.5], x: 3, z: -8 }], { speed: 5 });
    wait(simulation, 3);

    expect(moved(simulation, 1).x).toBeGreaterThan(2);
    expect(simulation.state.objects[1]!.position[1]).toBeCloseTo(1.25, 1);
  });

  test('can be washed into a waiting hole', () => {
    const simulation = play([POT]);
    drag(simulation, 6.5, -8, 1.2);
    wait(simulation, 4);

    expect(swallowed(simulation)).toBe(1);
  });
});

test('lighter objects move further than heavier ones', () => {
  const sizes = [0.6, 1, 1.4, 1.8, 2.3];
  const distances = sizes.map((size) => {
    const simulation = play([{ kind: 'crate', shape: 'box', size: [size, size, size], x: 3, z: -8 }]);
    wait(simulation, 1.5);
    return moved(simulation, 1).x;
  });

  expect(distances).toEqual(distances.toSorted((a, b) => b - a));
  expect(distances[0]).toBeGreaterThan(1.5);
  expect(distances[2]! / distances[0]!).toBeLessThan(0.8);
  // The heaviest is above the limit, so the water runs off it.
  expect(distances.at(-1)).toBeCloseTo(0, 2);
});

test('water of any kind moves the lightest objects at its full speed, and the heaviest not at all', () => {
  const force = { speed: 3, heaviest: 8 };
  expect([0, 2, 4, 8, 200].map((mass) => washSpeed(mass, force))).toEqual([3, 2.25, 1.5, 0, 0]);
});

describe('the pattern', () => {
  test('waits for the first drag, as the timer does', () => {
    const simulation = start(openLevel([HEAD, POT], { mechanics: [WATER] }));
    wait(simulation, 3);
    expect(sprinkler(simulation)).toMatchObject({ isOn: false, jets: [], gurgling: 0 });
    expect(moved(simulation, 1).x).toBeCloseTo(0, 3);
    simulation.step({ x: NUDGE, z: 0 });
    expect(sprinkler(simulation).isOn).toBe(true);
  });

  test('switches on and off at even times, and always gurgles before it comes on', () => {
    const simulation = play([], { on: 2, off: 3 });
    const seen: { phase: string; seconds: number }[] = [];
    wait(simulation, 20, () => {
      const { isOn, gurgling } = sprinkler(simulation);
      const phase = isOn ? 'on' : gurgling > 0 ? 'gurgling' : 'off';
      if (seen.at(-1)?.phase !== phase) seen.push({ phase, seconds: 0 });
      seen.at(-1)!.seconds += 1 / 60;
    });

    expect(seen.map(({ phase }) => phase).slice(0, 7)).toEqual(['on', 'off', 'gurgling', 'on', 'off', 'gurgling', 'on']);
    for (const { phase, seconds } of seen.slice(1, -1)) expect(seconds).toBeCloseTo({ on: 2, off: 1.8, gurgling: 1.2 }[phase]!, 1);
  });

  test('goes round and round', () => {
    const simulation = play([], { sweep: 360, turning: 90 });
    const turned: number[] = [];
    for (let second = 0; second < 6; second += 1) {
      turned.push(Math.round(sprinkler(simulation).turned / 10) * 10);
      wait(simulation, 1);
    }
    expect(turned).toEqual([0, 90, 180, 270, 0, 90]);
  });

  test('turns as far to one side as to the other, and back', () => {
    const simulation = play([], { sweep: 90, turning: 45 });
    const turned: number[] = [];
    wait(simulation, 8, () => turned.push(sprinkler(simulation).turned));

    expect(Math.max(...turned)).toBeCloseTo(45, 0);
    expect(Math.min(...turned)).toBeCloseTo(-45, 0);
    // Back to where it began after both sides.
    expect(Math.abs(turned.at(-1)! - turned[0]!)).toBeLessThan(1);
    for (let index = 1; index < turned.length; index += 1) expect(Math.abs(turned[index]! - turned[index - 1]!)).toBeLessThan(1);
  });

  test('goes on from where it stopped when the water comes back', () => {
    const simulation = play([], { sweep: 360, turning: 60, on: 1, off: 2 });
    wait(simulation, 1.5);
    const stopped = sprinkler(simulation).turned;
    wait(simulation, 1);
    expect(sprinkler(simulation).turned).toBe(stopped);
    wait(simulation, 0.6);
    expect(sprinkler(simulation).isOn).toBe(true);
    expect(sprinkler(simulation).turned - stopped).toBeGreaterThan(0);
    expect(sprinkler(simulation).turned - stopped).toBeLessThan(20);
  });

  test('has as many jets as the Level says, evenly spaced', () => {
    const simulation = play([], { jets: 3 });
    wait(simulation, 1);
    const angles = sprinkler(simulation).jets.map(({ x, z }) => Math.round((Math.atan2(x, z) * 180) / Math.PI));
    expect(angles.toSorted((a, b) => a - b)).toEqual([-150, -30, 90]);
  });

  test('can go from one sprinkler to the next', () => {
    const simulation = play([{ ...HEAD, z: 8 }], { on: 2, off: 2, stagger: 2 });
    const isOn = () => simulation.state.sprinklers.map((each) => each.isOn);
    wait(simulation, 1);
    expect(isOn()).toEqual([true, false]);
    wait(simulation, 2);
    expect(isOn()).toEqual([false, true]);
  });
});

test('a sprinkler that is swallowed sprays no more', () => {
  const simulation = start(openLevel([{ ...HEAD, size: [1.6, 1, 1.6] }, { ...POT, x: 5 }], { mechanics: [WATER] }));
  drag(simulation, 0, -8, 1.2);
  wait(simulation, 1);
  expect(simulation.state.sprinklers).toEqual([]);
  const { x } = moved(simulation, 1);
  wait(simulation, 2);
  expect(moved(simulation, 1).x).toBeCloseTo(x, 1);
});

test('sprinklers stay where they are in the water of others', () => {
  const other: ObjectSpec = { kind: 'light sprinkler', shape: 'cylinder', size: [0.6, 0.6, 0.6], x: 3, z: -8 };
  const simulation = play([other], {}, { mechanics: [WATER, { ...WATER, kinds: ['light sprinkler'], reach: 3 }] });
  wait(simulation, 3);
  expect(moved(simulation, 1).x).toBeCloseTo(0, 2);
});

const wall = (x: number, z: number, length: number, turn = 0): Obstacle => ({ type: 'wall', x, z, length, turn, look: 'stone' });

describe('walls', () => {
  test('stop the water', () => {
    const simulation = play([{ ...POT, x: 6 }], {}, { obstacles: [wall(4, -8, 6, 90)] });
    wait(simulation, 3);
    expect(sprinkler(simulation).jets[0]!.length).toBeCloseTo(3.8, 0);
    expect(moved(simulation, 1).x).toBeCloseTo(0, 2);
  });

  test('never have an object pushed so near that the hole cannot reach it, even in a corner or by another object', () => {
    // A corner of two walls that the water blows straight into, and the hole at its widest.
    const corner = [wall(6, -8, 14, 90), wall(0, -14.5, 14)];
    const objects = [1.5, 2.5, 3.5].flatMap((x) => [-9.5, -11, -12.5].map((z) => ({ ...POT, x, z })));
    const level = openLevel([{ ...HEAD, x: -2, z: -7, turn: 135 }, ...objects, { ...POT, kind: 'key', x: -14, z: 14 }], {
      mechanics: [{ ...WATER, speed: 4, reach: 14, spread: 40 }], obstacles: corner, tierMass: [0.1, 0.1, 0.1, 0.1, 0.1], width: 60, depth: 60,
    });
    const simulation = start(level);
    simulation.step({ x: NUDGE, z: 0 });
    wait(simulation, 15);

    const margin = (1 - Math.SQRT1_2) * 1.35 ** 5;
    objects.forEach((_, index) => {
      const [x, , z] = simulation.state.objects[index + 1]!.position;
      expect(6 - 0.2 - x, `pot ${index} from the wall to its east`).toBeGreaterThan(margin);
      expect(z + 14.5 - 0.2, `pot ${index} from the wall to its north`).toBeGreaterThan(margin);
    });
    expect(objects.filter((_, index) => Math.hypot(moved(simulation, index + 1).x, moved(simulation, index + 1).z) > 1).length).toBeGreaterThan(4);
    simulation.free();
  });

  test('nor does the edge of the Level', () => {
    const simulation = play([{ ...POT, x: 16 }], { reach: 25, speed: 5 }, { objects: [{ ...HEAD, x: 10, z: -17 }, { ...POT, x: 14, z: -17 }, { ...POT, kind: 'far target', x: -15, z: 15 }], targets: ['far target'] });
    wait(simulation, 8);
    const [x, y] = simulation.state.objects[1]!.position;
    expect(x + 0.45).toBeLessThan(20 - (1 - Math.SQRT1_2) + 0.02);
    expect(y).toBeCloseTo(0.5, 1);
    drag(simulation, 19, -17, 4);
    wait(simulation, 2);
    expect(simulation.state.objects[1]!.phase).toBe('swallowed');
  });
});

const TEST_LEVEL: LevelDraft = {
  version: 1,
  world: 'testing ground',
  seed: 5,
  timeLimit: 60,
  tierMass: [5],
  objects: {
    sprinkler: { shape: 'cylinder', size: [2, 1, 2], material: 'metal' },
    pot: { shape: 'cylinder', size: [0.9, 1, 0.9], material: 'stone' },
    'cold frame': { shape: 'box', size: [2.1, 1.2, 1.4], material: 'wood' },
  },
  targets: ['pot', 'cold frame'],
  mechanics: [{ type: 'sprinkler', kinds: ['sprinkler'], reach: 9, jets: 2, sweep: 360, turning: 40 }],
  layout: {
    width: 28,
    depth: 28,
    placements: [
      { kind: 'sprinkler', x: -5, z: -5 },
      { kind: 'sprinkler', x: 6, z: 4, turn: 60 },
      ...Array.from({ length: 16 }, (_, index) => ({ kind: 'pot', x: -9 + (index % 8) * 2.6, z: index < 8 ? -8 : 8 })),
      { kind: 'cold frame', x: 0, z: -11 },
      { kind: 'cold frame', x: 10, z: -2 },
    ],
  },
};

describe('in a Level file', () => {
  test('the Bot can clear a Level that uses it', () => {
    const level = loadLevel(parseLevel(TEST_LEVEL));
    expect(findMassProblems(level)).toEqual([]);
    expect(level.objects.filter(({ kind }) => kind === 'pot').every((pot) => massOf(pot) < 10)).toBe(true);
    expect(proveLevel(physics, level, TEST_LEVEL.seed)).toMatchObject({ passed: true });
  });

  test.each([
    ['a kind that the Level does not have', [{ type: 'sprinkler', kinds: ['hose'], reach: 8 }], '"hose" is not one of this Level\'s objects'],
    ['a kind that is already a sprinkler', [{ type: 'sprinkler', kinds: ['sprinkler'], reach: 8 }, { type: 'sprinkler', kinds: ['sprinkler'], reach: 5 }], '"sprinkler" is already a sprinkler'],
    ['water that comes back without a warning', [{ type: 'sprinkler', kinds: ['sprinkler'], reach: 8, off: 0.5 }], 'to leave time for the warning'],
    ['water that is faster than the hole', [{ type: 'sprinkler', kinds: ['sprinkler'], reach: 8, speed: 8 }], 'speed'],
  ] as const)('%s is refused', (_, mechanics, message) => {
    expect(() => parseLevel({ ...TEST_LEVEL, mechanics })).toThrow(message);
  });
});
