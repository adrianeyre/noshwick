import { describe, expect, test } from 'vitest';
import { loadLevel, parseLevel, proveLevel, rotate, type LevelFile, type MechanicSettings, type ObjectSpec, type Simulation } from '../src/index.ts';
import { CUBE, drag, openLevel, physics, start, swallowed, wait } from './play.ts';

type Bell = Extract<MechanicSettings, { type: 'bell' }>;
type Crowd = Bell['crowds'][number];

/** Across the Level from west to east, 5 m north of where the hole starts. */
const ACROSS: Crowd = { path: [[-21, -5], [21, -5]], corner: 2, size: 12, abreast: 2 };
const BELL: Bell = { type: 'bell', first: 1, every: 60, warning: 3, speed: 2, people: ['red', 'blue'], crowds: [ACROSS] };

const ring = (bell: Partial<Bell> = {}, objects: readonly ObjectSpec[] = []) => start(openLevel(objects, { mechanics: [{ ...BELL, ...bell }] }));
/** Starts the timer, and with it the bell, without going anywhere. */
const begin = (simulation: Simulation) => {
  simulation.step({ x: 0.001, z: 0 });
  simulation.step({ x: -0.001, z: 0 });
};
const people = ({ state }: Simulation) => state.people;
const bellOf = ({ state }: Simulation) => state.bell!;
/** Metres from the rim of the hole to the middle of the nearest person. */
const nearest = ({ state: { people: all, hole } }: Simulation) =>
  Math.min(Infinity, ...all.map(({ position: [x, , z] }) => Math.hypot(x - hole.x, z - hole.z) - hole.radius));
/** Plays until nobody is left outside, and returns how many seconds that took. */
function untilClear(simulation: Simulation, each = () => {}): number {
  let ticks = 0;
  while (people(simulation).length > 0 && ticks < 60 * 60) {
    simulation.step();
    each();
    ticks += 1;
  }
  return ticks / 60;
}

/** How many people come out together, and how long they take. */
const count = (bell: Partial<Bell>) => {
  const simulation = ring(bell);
  drag(simulation, 0, 10, 1);
  wait(simulation, 3.5);
  let most = 0;
  const seconds = untilClear(simulation, () => (most = Math.max(most, people(simulation).length)));
  return { most, seconds };
};

describe('the bell', () => {
  test('waits for the first drag, then rings as a warning before anyone comes out', () => {
    const simulation = ring();
    wait(simulation, 10);
    expect(bellOf(simulation)).toEqual({ rings: 0, warning: 0, isOut: false });

    begin(simulation);
    wait(simulation, 0.9);
    expect(bellOf(simulation).rings).toBe(0);
    wait(simulation, 0.2);
    expect(bellOf(simulation).rings).toBe(1);
    expect(bellOf(simulation).warning).toBeGreaterThan(2.8);

    wait(simulation, 2.7, () => expect(people(simulation)).toHaveLength(0));
    wait(simulation, 1);
    expect(bellOf(simulation)).toEqual({ rings: 1, warning: 0, isOut: true });
    expect(people(simulation).length).toBeGreaterThan(0);
  });

  test('rings again after the time that the Level sets', () => {
    const simulation = ring({ every: 40 });
    begin(simulation);

    wait(simulation, 39);
    expect(bellOf(simulation).rings).toBe(1);
    wait(simulation, 3);
    expect(bellOf(simulation).rings).toBe(2);
  });
});

describe('a crowd', () => {
  test('leaves one door, keeps to its path and goes in at the other', () => {
    const simulation = ring({ crowds: [{ ...ACROSS, path: [[-21, -8], [0, -8], [0, 21]], corner: 3 }] });
    const seen = new Set<number>();
    const firstSeen = new Map<number, number>();
    drag(simulation, 12, 8, 1);
    wait(simulation, 3.15);
    untilClear(simulation, () => {
      for (const { id, position: [x, y, z] } of people(simulation)) {
        if (!seen.has(id)) firstSeen.set(id, x);
        seen.add(id);
        expect(y).toBe(0);
        // Never far from one of the two straight parts.
        expect(Math.min(Math.abs(z + 8), Math.abs(x))).toBeLessThan(1.6);
      }
    });

    expect(seen.size).toBe(12);
    for (const x of firstSeen.values()) expect(x).toBeLessThan(-20);
  });

  test('faces the way that it walks, and fades in and out at the doors', () => {
    const simulation = ring();
    begin(simulation);
    const solidities: number[] = [];
    wait(simulation, 10, () => {
      for (const { rotation, position, solidity } of people(simulation)) {
        if (position[0] < -20.9) solidities.push(solidity);
        else if (position[0] > -19) {
          expect(rotate([0, 0, 1], rotation)[0]).toBeGreaterThan(0.9);
          expect(solidity).toBe(1);
        }
      }
    });
    expect(Math.min(...solidities)).toBeLessThan(0.15);
  });

  test('its size, path, speed and time come from the Level', () => {
    const usual = count({});
    expect(usual.most).toBe(12);
    // 42 m at 2 m/s, and the last of six rows sets off 6 m after the first.
    expect(usual.seconds).toBeGreaterThan(21);
    expect(usual.seconds).toBeLessThan(26);
    expect(count({ crowds: [{ ...ACROSS, size: 3 }] }).most).toBe(3);
    expect(count({ speed: 4 }).seconds).toBeLessThan(usual.seconds * 0.65);
    expect(count({ crowds: [ACROSS, { ...ACROSS, path: [[21, -12], [-21, -12]], size: 5 }] }).most).toBe(17);
  });

  test('nudges light things out of its way', () => {
    const ball: ObjectSpec = { kind: 'ball', shape: 'sphere', size: [0.8, 0.8, 0.8], x: 0, z: -5 };
    const simulation = ring({}, [ball]);
    drag(simulation, 0, 10, 1);
    wait(simulation, 3.5);
    untilClear(simulation);

    const [x, , z] = simulation.state.objects[0]!.position;
    expect(Math.hypot(x, z + 5)).toBeGreaterThan(0.5);
    expect(simulation.state.objects[0]!.phase).toBe('standing');
  });
});

const clampStep = (value: number) => Math.min(0.12, Math.max(-0.12, value));

describe('the hole', () => {
  test('is blocked by a crowd, and gets through once it has passed', () => {
    const simulation = ring({ crowds: [{ ...ACROSS, size: 40, abreast: 3 }] });
    begin(simulation);
    // Until the crowd fills the way ahead.
    wait(simulation, 17);
    expect(people(simulation).length).toBeGreaterThan(20);

    drag(simulation, 0, -9, 1.5, () => expect(nearest(simulation)).toBeGreaterThan(0.38));
    expect(simulation.state.hole.z).toBeGreaterThan(-4.6);

    untilClear(simulation);
    drag(simulation, 0, -9, 1.5);
    wait(simulation, 1);
    expect(simulation.state.hole.z).toBeLessThan(-9);
  });

  test('never swallows anyone or gets beneath their feet, whatever it does and however it grows', () => {
    const crumbs = Array.from({ length: 5 }, (_, index): ObjectSpec => ({ kind: 'crumb', shape: 'box', size: [0.5, 0.5, 0.5], x: index * 3 - 6, z: -3 }));
    const level = openLevel(crumbs, { mechanics: [{ ...BELL, first: 0, crowds: [{ ...ACROSS, size: 24, abreast: 3 }] }], tierMass: [0.1, 0.1, 0.1, 0.1, 0.1] });
    const simulation = start(level);
    const check = () => {
      expect(nearest(simulation)).toBeGreaterThan(0.38);
      for (const { position, rotation } of people(simulation)) {
        expect(position[1]).toBe(0);
        // Always upright.
        expect(rotate([0, 1, 0], rotation)[1]).toBeCloseTo(1);
      }
    };
    wait(simulation, 1, check);
    for (const [x, z] of [[-6, -3], [12, 0], [-8, -6], [4, 6], [-8, -8], [10, 3], [0, -4], [-6, 8]] as const) drag(simulation, x, z, 2.5, check);
    untilClear(simulation, check);

    expect(simulation.state.tier).toBe(6);
    expect(people(simulation)).toHaveLength(0);
  });

  test.each([
    ['in the middle of the path', 0, -5],
    ['a little to one side', 0, -4],
    ['at the edge of the Level, where they come out', -19, -5],
    ['where they go in', 19, -5],
  ])('standing %s holds nobody up: they walk round it', (_, x, z) => {
    const simulation = ring();
    drag(simulation, x, z, 0.9);
    wait(simulation, 4);
    const seconds = untilClear(simulation, () => expect(nearest(simulation)).toBeGreaterThan(0.38));

    // An undisturbed crowd needs about 23 s.
    expect(seconds).toBeLessThan(28);
    expect(seconds).toBeGreaterThan(15);
  });

  test('can always leave a corner that a crowd walks round', () => {
    // Past the hole on both of its open sides, with the edge of the Level behind it.
    const simulation = ring({ first: 5, crowds: [{ path: [[21, -15], [13.5, -15], [13.5, -21]], corner: 1, size: 40, abreast: 3 }] });
    drag(simulation, 19, -19, 4);
    wait(simulation, 4);
    let blocked = 0;
    while (simulation.state.hole.x > 5 && blocked < 60 * 60) {
      drag(simulation, -0.1, 0.1, 1 / 60);
      blocked += 1;
    }

    expect(blocked / 60).toBeLessThan(35);
  });

  test('is not held up for good by people that it keeps from getting home', () => {
    const simulation = ring({ crowds: [{ ...ACROSS, size: 4 }] });
    begin(simulation);
    wait(simulation, 6);
    // Stays right in front of the first of them, and pushes back.
    for (let tick = 0; tick < 60 * 45; tick += 1) {
      const [first] = people(simulation);
      if (!first) break;
      const { hole } = simulation.state;
      simulation.step({ x: clampStep(first.position[0] + 1.2 - hole.x), z: clampStep(first.position[2] - hole.z) });
    }

    drag(simulation, -simulation.state.hole.x, 10 - simulation.state.hole.z, 3);
    expect(untilClear(simulation)).toBeLessThan(20);
  });
});

const play = (seed: number) => {
  const simulation = start(openLevel([CUBE], { mechanics: [BELL] }), seed);
  drag(simulation, 3, -4, 8);
  return JSON.stringify(simulation.state.people);
};

test('the same seed gives the same crowd, and another seed a different one', () => {
  expect(play(1)).toBe(play(1));
  expect(play(1)).not.toBe(play(2));
});

/** A small Level built around the bell, as a file. Its Targets are on both sides of the crowd. */
const FILE = {
  version: 1,
  world: 'school',
  seed: 1,
  timeLimit: 60,
  tierMass: [2, 5],
  objects: { bag: { shape: 'box', size: [0.9, 0.9, 0.7], material: 'soft' }, desk: { shape: 'box', size: [1.7, 1.1, 1.2], material: 'wood' } },
  targets: ['desk'],
  mechanics: [
    { type: 'bell', first: 3, every: 36, speed: 2, people: ['pupil'], crowds: [{ path: [[-17, -4], [17, -4]], size: 20 }, { path: [[17, 5], [-17, 5]], size: 20 }] },
  ],
  layout: {
    width: 32,
    depth: 32,
    placements: [
      ...[-6, -4, -2, 2, 4, 6].flatMap((x) => [{ kind: 'bag', x, z: 1 }, { kind: 'bag', x, z: -1.4 }]),
      ...[-9, -3, 3, 9].flatMap((x) => [{ kind: 'desk', x, z: -9 }, { kind: 'desk', x, z: 10 }]),
    ],
  },
};

test('the Bot clears a Level with a bell', () => {
  const level = loadLevel(parseLevel(FILE));
  const { runs, passed } = proveLevel(physics, level, FILE.seed);

  expect(runs.filter(({ counts }) => counts).length).toBeGreaterThanOrEqual(4);
  expect(passed).toBe(true);
}, 60_000);

describe('checking a Level file', () => {
  const [settings] = FILE.mechanics;
  const [crowd] = settings!.crowds;
  const parse = (change: object, level: object = {}): LevelFile => parseLevel({ ...FILE, ...level, mechanics: [{ ...settings, ...change }] });

  test('the warning, corners and rows have defaults', () => {
    expect(parse({}).mechanics[0]).toMatchObject({ warning: 3, crowds: [{ corner: 2, abreast: 2 }, {}] });
  });

  test.each([
    ['a door inside the Level', { crowds: [{ ...crowd, path: [[-12, -4], [17, -4]] }] }, /crowds\[0\]\.path\[0\]: must be at least 0\.4 m beyond the edge/],
    ['a bell that rings before everyone is back', { every: 20 }, /crowds\[0\]\.size: needs [\d.]+ s to cross .* rings again after 20 s/],
    ['a path through an object', { crowds: [{ ...crowd, path: [[-17, -9], [17, -9]] }] }, /crowds\[0\]\.path: leads into the "desk" at -9, -9/],
    ['paths that cross', { crowds: [crowd, { path: [[0, 17], [0, -17]], size: 4 }] }, /crowds\[1\]\.path: crosses the path of mechanics\[0\]\.crowds\[0\]/],
    ['too many people', { every: 90, crowds: [-4, 5, 13].map((z) => ({ path: [[-17, z], [17, z]], size: 40, abreast: 4 })) }, /120 people in all, and the most is 80/],
    ['a warning that is too short to notice', { warning: 0.5 }, /warning/],
    ['a crowd without a model', { people: [] }, /must name at least one model/],
  ])('rejects %s', (_, change, problem) => {
    expect(() => parse(change)).toThrow(problem);
  });

  test('rejects a second bell, because nobody could tell which one is ringing', () => {
    expect(() => parseLevel({ ...FILE, mechanics: [settings, settings] })).toThrow(/mechanics\[1\]: a Level can only have one bell/);
  });

  test('rejects a path through a wall', () => {
    expect(() => parse({}, { obstacles: [{ type: 'wall', x: 13, z: -3, length: 6, turn: 90 }] })).toThrow(/crowds\[0\]\.path: leads into the wall at obstacles\[0\]/);
  });
});

test('a crowd swallows no time from objects: they fall in beside it as usual', () => {
  const simulation = ring({}, [{ ...CUBE, z: -2.6 }]);
  begin(simulation);
  wait(simulation, 14);
  drag(simulation, 0, -2.6, 1);
  wait(simulation, 1);

  expect(swallowed(simulation)).toBe(1);
});
