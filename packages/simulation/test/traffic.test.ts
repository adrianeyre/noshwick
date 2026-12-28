import { describe, expect, test } from 'vitest';
import { loadLevel, parseLevel, proveLevel, rotate, type LevelFile, type MechanicSettings, type ObjectSpec, type Simulation } from '../src/index.ts';
import { drag, openLevel, physics, start, swallowed, wait } from './play.ts';

type Traffic = Extract<MechanicSettings, { type: 'traffic' }>;

/** A square loop, driven clockwise as the camera sees it: east along the back, then south, west and north. */
const LOOP: Traffic = {
  type: 'traffic',
  route: [[-10, -10], [10, -10], [10, 10], [-10, 10]],
  corner: 4,
  vehicles: ['car', 'lorry'],
  speed: 3,
  gap: 1.5,
};
const CAR: ObjectSpec = { kind: 'car', shape: 'box', size: [1.6, 1.5, 2.8], x: 0, z: -10, turn: 90 };
const cars = (...places: number[]) => places.map((x) => ({ ...CAR, x }));

const place = (simulation: Simulation, index: number) => simulation.state.objects[index]!.position;
/** Metres from the middle of the loop's square, measured to its nearest side. */
const fromMiddle = ([x, , z]: readonly [number, number, number]) => Math.max(Math.abs(x), Math.abs(z));

/** How far one vehicle travels in some seconds, added up step by step. */
function travelled(simulation: Simulation, index: number, seconds: number): number {
  let total = 0;
  let [lastX, , lastZ] = place(simulation, index);
  wait(simulation, seconds, () => {
    const [x, , z] = place(simulation, index);
    total += Math.hypot(x - lastX, z - lastZ);
    [lastX, lastZ] = [x, z];
  });
  return total;
}

/** How far a vehicle gets in ten seconds. */
function distanceAt(speed: number): number {
  return travelled(start(openLevel(cars(0), { mechanics: [{ ...LOOP, speed }] })), 0, 10);
}

describe('driving', () => {
  test('a vehicle keeps to its route all the way round, facing the way it goes', () => {
    const simulation = start(openLevel(cars(0), { mechanics: [LOOP] }));
    const sides = new Set<string>();

    // A lap is about 75 m.
    wait(simulation, 30, () => {
      const { position, previous, rotation } = simulation.state.objects[0]!;
      const [x, y, z] = position;
      expect(fromMiddle(position)).toBeLessThan(10.8);
      // Rounding a corner cuts it, but never into the middle.
      expect(fromMiddle(position)).toBeGreaterThan(7.5);
      expect(y).toBeCloseTo(0.75, 1);
      sides.add(Math.abs(x) > Math.abs(z) ? (x > 0 ? 'east' : 'west') : z > 0 ? 'south' : 'north');

      const moved = Math.hypot(x - previous.position[0], z - previous.position[2]);
      if (moved < 0.03) return;
      const [frontX, , frontZ] = rotate([0, 0, 1], rotation);
      expect((frontX * (x - previous.position[0]) + frontZ * (z - previous.position[2])) / moved).toBeGreaterThan(0.75);
    });

    expect([...sides].toSorted()).toEqual(['east', 'north', 'south', 'west']);
    const [x, , z] = place(simulation, 0);
    expect(Math.hypot(x, z)).toBeGreaterThan(7.5);
  });

  test('its speed is set by the Level', () => {
    expect(distanceAt(2)).toBeCloseTo(20, -0.5);
    expect(distanceAt(5)).toBeGreaterThan(44);
  });

  test('every vehicle placed on the route drives, and the same kind elsewhere stays parked', () => {
    const parked: ObjectSpec = { ...CAR, x: 0, z: 0 };
    const simulation = start(openLevel([...cars(-6, 0, 6), parked], { mechanics: [LOOP] }));

    wait(simulation, 2);

    for (const index of [0, 1, 2]) expect(place(simulation, index)[0]).toBeGreaterThan([-6, 0, 6][index]! + 2);
    expect(place(simulation, 3)[0]).toBeCloseTo(0, 2);
  });

  test('two routes run at once without mixing, even side by side', () => {
    const inner: Traffic = { ...LOOP, route: [[-7, 7], [7, 7], [7, -7], [-7, -7]], speed: 4 };
    const simulation = start(openLevel([...cars(0), { ...CAR, z: -7, turn: -90 }], { mechanics: [LOOP, inner] }));

    wait(simulation, 40, () => {
      expect(fromMiddle(place(simulation, 0))).toBeGreaterThan(7.5);
      expect(fromMiddle(place(simulation, 1))).toBeLessThan(7.8);
    });
  });
});

/** The least room between any two of the first few vehicles while time passes. */
function leastRoom(simulation: Simulation, count: number, seconds: number): number {
  let least = Infinity;
  wait(simulation, seconds, () => {
    for (let a = 0; a < count; a += 1) {
      for (let b = 0; b < a; b += 1) {
        const [ax, , az] = place(simulation, a);
        const [bx, , bz] = place(simulation, b);
        least = Math.min(least, Math.hypot(ax - bx, az - bz));
      }
    }
  });
  return least;
}

describe('queueing', () => {
  test('vehicles that start close together never run into each other', () => {
    const simulation = start(openLevel(cars(-8, -4, 0, 4, 8), { mechanics: [{ ...LOOP, speed: 5 }] }));

    // Their middles are 2.8 m apart when they touch.
    expect(leastRoom(simulation, 5, 30)).toBeGreaterThan(2.9);
  });

  test('a vehicle stops behind one that is stuck, and waits', () => {
    // Two heavy blocks hold the first car, which can't push them away.
    const wall: ObjectSpec = { kind: 'wall', shape: 'box', size: [6, 6, 8], x: 8, z: -10 };
    const simulation = start(openLevel([...cars(3, -6), wall], { mechanics: [LOOP] }));

    wait(simulation, 8);

    const gap = place(simulation, 0)[0] - place(simulation, 1)[0] - 2.8;
    expect(gap).toBeGreaterThan(1.2);
    expect(gap).toBeLessThan(2.2);
    expect(travelled(simulation, 1, 2)).toBeLessThan(0.1);
  });
});

describe('the hole', () => {
  /** Tiers that need next to nothing, so that swallowing a crumb makes the hole as wide as a test needs. */
  const crumb: ObjectSpec = { kind: 'crumb', shape: 'box', size: [0.4, 0.4, 0.4], x: 0, z: 0 };
  const widened = (tiers: number, objects: readonly ObjectSpec[], mechanics: readonly Traffic[] = [LOOP]) =>
    start(openLevel([crumb, ...objects], { mechanics, tierMass: Array.from({ length: tiers - 1 }, () => 0.01) }));

  test('a moving vehicle falls into a hole that is wide enough', () => {
    const simulation = widened(4, cars(-9));

    drag(simulation, 0, -10, 1.8);
    wait(simulation, 6);

    expect(simulation.state.tier).toBe(4);
    expect(simulation.state.objects[1]!.phase).toBe('swallowed');
  });

  test('a vehicle that is too long for the hole holds up the traffic, until the hole moves on', () => {
    const simulation = start(openLevel([...cars(-8), { ...CAR, x: -10, z: -5, turn: 180 }], { mechanics: [LOOP] }));

    drag(simulation, 0, -10, 1.8);
    wait(simulation, 8);

    expect(swallowed(simulation)).toBe(0);
    expect(travelled(simulation, 0, 1)).toBeLessThan(0.1);
    expect(travelled(simulation, 1, 1)).toBeLessThan(0.1);

    drag(simulation, 0, 10, 1.5);
    wait(simulation, 3);
    for (const index of [0, 1]) expect(travelled(simulation, index, 5)).toBeGreaterThan(11);
  });

  test('the traffic behind a swallowed vehicle carries on', () => {
    const simulation = widened(4, [...cars(-1, -9), { ...CAR, x: -10, z: -2, turn: 180 }]);

    drag(simulation, 6, -10, 1.6);
    while (simulation.state.objects[1]!.phase !== 'swallowed') wait(simulation, 0.1);
    // Out of the way before the next one arrives.
    drag(simulation, -3, 14, 1);
    const travelledAfter = travelled(simulation, 2, 20);

    expect(simulation.state.objects.slice(2, 4).map(({ phase }) => phase)).toEqual(['standing', 'standing']);
    expect(travelledAfter).toBeGreaterThan(50);
  });

  test('a vehicle that the hole tips up as it leaves gets back on its wheels', () => {
    const simulation = start(openLevel(cars(-8), { mechanics: [LOOP] }));
    const upright = () => rotate([0, 1, 0], simulation.state.objects[0]!.rotation)[1];
    let leastUpright = 1;
    drag(simulation, 0, -10, 1.8);
    wait(simulation, 5);
    const watch = () => {
      leastUpright = Math.min(leastUpright, upright());
    };
    drag(simulation, 0, 10, 1.5, watch);
    wait(simulation, 4, watch);

    expect(leastUpright).toBeLessThan(0.8);
    expect(upright()).toBeGreaterThan(0.99);
    expect(travelled(simulation, 0, 4)).toBeGreaterThan(11);
  });

  test('a waiting hole swallows a whole queue, one after another', () => {
    const lorry: ObjectSpec = { ...CAR, kind: 'lorry', size: [1.8, 2.2, 3.4] };
    const simulation = widened(5, [...cars(2, -2.5), { ...lorry, x: -7 }]);

    drag(simulation, 8, -9, 2);
    wait(simulation, 12);

    expect(swallowed(simulation)).toBe(4);
  });

  test('traffic never jams, wherever the hole goes', () => {
    // Too narrow to swallow a car, so it only ever unsettles them.
    const simulation = start(openLevel(cars(-8, -3, 2, 7), { mechanics: [LOOP] }));
    for (let lap = 0; lap < 3; lap += 1) {
      drag(simulation, 9, -9, 2);
      drag(simulation, 0, 18, 3);
      drag(simulation, -18, 0, 3);
      drag(simulation, 9, -9, 2);
    }

    for (const index of [0, 1, 2, 3]) {
      if (simulation.state.objects[index]!.phase !== 'swallowed') expect(travelled(simulation, index, 5)).toBeGreaterThan(8);
    }
  });
});

test('the same seed gives the same traffic', () => {
  const [first, second] = [1, 2].map(() => {
    const simulation = start(openLevel(cars(-8, -3, 2), { mechanics: [LOOP] }));
    drag(simulation, 3, -10, 4);
    return JSON.stringify(simulation.state);
  });

  expect(first).toBe(second);
});

/** A small Level built around traffic, as a file. */
const FILE = {
  version: 1,
  world: 'city',
  seed: 1,
  timeLimit: 60,
  tierMass: [1.5, 4],
  objects: {
    crate: { shape: 'box', size: [0.9, 0.9, 0.9], material: 'wood' },
    drum: { shape: 'cylinder', size: [1.6, 1.4, 1.6], material: 'metal' },
    car: { shape: 'box', size: [1.6, 1.5, 2.8], material: 'metal' },
  },
  targets: ['car'],
  mechanics: [{ type: 'traffic', route: [[-10, -10], [10, -10], [10, 10], [-10, 10]], vehicles: ['car'], speed: 3 }],
  layout: {
    width: 30,
    depth: 30,
    placements: [
      ...[-4, -2, 0, 2, 4].map((x) => ({ kind: 'crate', x, z: 4 })),
      ...[-4, 0, 4].map((x) => ({ kind: 'drum', x, z: -4 })),
      { kind: 'car', x: 0, z: -10, turn: 90 },
      { kind: 'car', x: 10, z: 0 },
      { kind: 'car', x: 0, z: 10, turn: -90 },
      { kind: 'car', x: -10, z: 0, turn: 180 },
    ],
  },
};

test('the Bot clears a Level whose Targets are all driving', () => {
  const { runs, passed } = proveLevel(physics, loadLevel(parseLevel(FILE)), FILE.seed);

  expect(runs.filter(({ result }) => result === 'cleared').length).toBeGreaterThanOrEqual(4);
  expect(passed).toBe(true);
}, 60_000);

describe('checking a Level file', () => {
  const [settings] = FILE.mechanics;
  const parse = (...changes: object[]): LevelFile => parseLevel({ ...FILE, mechanics: changes.map((change) => ({ ...settings, ...change })) });

  test('corners and gaps have defaults', () => {
    expect(parse({}).mechanics[0]).toMatchObject({ corner: 4, gap: 1.5 });
  });

  test.each([
    ['a vehicle that is not an object of the Level', [{ vehicles: ['bus'] }], /mechanics\[0\]\.vehicles\[0\]: "bus" is not one of/],
    ['a route that nothing stands on', [{ route: [[-5, -5], [5, -5], [5, 5]] }], /mechanics\[0\]\.route: has no vehicle/],
    ['a route outside the Level', [{ route: [[-10, -10], [40, -10], [10, 10]] }], /mechanics\[0\]\.route\[1\]: is outside the Level/],
    ['a route that crosses itself', [{ route: [[-10, -10], [10, 10], [10, -10], [-10, 10]] }], /crosses itself/],
    ['two routes that cross', [{}, { route: [[0, -12], [12, 0], [0, 4], [-12, 0]] }], /mechanics\[1\]\.route: crosses the route of mechanics\[0\]/],
    ['a route with two corners', [{ route: [[-10, -10], [10, -10]] }], /at least 3 corners/],
  ])('rejects %s', (_, changes, problem) => {
    expect(() => parse(...changes)).toThrow(problem);
  });
});
