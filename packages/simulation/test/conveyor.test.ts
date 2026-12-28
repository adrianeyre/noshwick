import { describe, expect, test } from 'vitest';
import { findRouteProblems, LevelError, loadLevel, parseLevel, proveLevel, type LevelDraft, type ObjectSpec, type Simulation, type Spot } from '../src/index.ts';
import { belt, CUBE, drag, openLevel, physics, start, swallowed, wait } from './play.ts';

const STRAIGHT = belt([[-5, -5], [5, -5]]);
const SUITCASE: ObjectSpec = { kind: 'suitcase', shape: 'box', size: [1.3, 0.9, 0.6], x: 0, z: 0 };
const LOOP: readonly Spot[] = [[-9, -14], [9, -14], [9, -4], [-9, -4]];

const at = ({ state }: Simulation, index: number) => state.objects[index]!.position;

/** Suitcases in a row along the x axis, each turned another way. */
function row(count: number, x: number, z: number, gap: number): ObjectSpec[] {
  return Array.from({ length: count }, (_, index) => ({ ...SUITCASE, x: x + index * gap, z, turn: index * 37 }));
}

/** The longest that any of some objects stayed within a quarter of a metre, in seconds. */
function longestRest(simulation: Simulation, count: number, seconds: number): number {
  const since = Array.from({ length: count }, () => 0);
  const spots = Array.from({ length: count }, (_, index) => at(simulation, index));
  let longest = 0;
  let tick = 0;
  wait(simulation, seconds, () => {
    tick += 1;
    spots.forEach(([x, , z], index) => {
      const [nowX, , nowZ] = at(simulation, index);
      if (Math.hypot(nowX - x, nowZ - z) > 0.25) {
        spots[index] = at(simulation, index);
        since[index] = tick;
      }
      longest = Math.max(longest, tick - since[index]!);
    });
  });
  return longest / 60;
}

describe('a belt', () => {
  test('carries what stands on it at its own speed, and nothing else', () => {
    const simulation = start(openLevel([{ ...CUBE, x: -4 }, { ...CUBE, z: 5 }], { mechanics: [STRAIGHT] }));

    wait(simulation, 3);

    expect(at(simulation, 0)[0]).toBeCloseTo(-1, 1);
    expect(at(simulation, 1)[0]).toBeCloseTo(0, 2);
  });

  test.each([0.5, 1, 2.5])('leaves everything beyond its end, however many things follow each other, at %d m/s', (speed) => {
    const simulation = start(openLevel(row(5, -4.6, -5, 1.9), { mechanics: [{ ...STRAIGHT, speed }] }));

    wait(simulation, 10 / speed + 8);
    const rested = [0, 1, 2, 3, 4].map((index) => at(simulation, index));
    for (const [x] of rested) expect(x).toBeGreaterThan(5);
    for (const [x] of rested) expect(x).toBeLessThan(10);

    wait(simulation, 2);
    rested.forEach(([x], index) => expect(at(simulation, index)[0]).toBeCloseTo(x, 2));
  });

  test('runs the way that its points are listed', () => {
    const [there, back] = [STRAIGHT, belt([[5, -5], [-5, -5]])].map((each) => start(openLevel([CUBE], { mechanics: [each] })));

    for (const simulation of [there!, back!]) wait(simulation, 2);

    expect(at(there!, 0)[0]).toBeCloseTo(2, 1);
    expect(at(back!, 0)[0]).toBeCloseTo(-2, 1);
  });

  test('carries something tall without tipping it over', () => {
    const post: ObjectSpec = { kind: 'post', shape: 'box', size: [0.5, 2.5, 0.5], x: -4, z: -5 };
    const simulation = start(openLevel([post], { mechanics: [{ ...STRAIGHT, speed: 3 }] }));

    wait(simulation, 2.5);

    expect(at(simulation, 0)[0]).toBeGreaterThan(2);
    expect(at(simulation, 0)[1]).toBeCloseTo(1.25, 1);
  });

  test('that runs into the edge of the Level leaves things standing inside it', () => {
    // As fast as a belt can go, with a queue pushing from behind.
    const queue = [10, 7, 4, 1].map((x) => ({ ...CUBE, x }));
    const simulation = start(openLevel(queue, { mechanics: [belt([[-5, -5], [25, -5]], { speed: 5 })] }));

    wait(simulation, 20);

    expect(at(simulation, 0)[0]).toBeGreaterThan(18);
    for (const index of queue.keys()) {
      expect(at(simulation, index)[0]).toBeLessThan(19.5);
      expect(at(simulation, index)[1]).toBeGreaterThan(0.5);
    }
  });
});

describe('the hole', () => {
  test('passes beneath a belt, which goes on as before', () => {
    const simulation = start(openLevel([], { mechanics: [STRAIGHT] }));

    drag(simulation, 0, -12, 3);
    wait(simulation, 1);

    expect(simulation.state.hole.z).toBeCloseTo(-12, 1);
  });

  test('swallows what a belt brings to it', () => {
    const simulation = start(openLevel([{ ...CUBE, x: -4 }], { mechanics: [STRAIGHT] }));

    drag(simulation, 0, -5, 1.5);
    wait(simulation, 5);

    expect(swallowed(simulation)).toBe(1);
  });

  test('is not forced to take something too large, which the belt carries on once it has moved away', () => {
    const ball: ObjectSpec = { kind: 'ball', shape: 'sphere', size: [2.4, 2.4, 2.4], x: -4, z: -5 };
    const simulation = start(openLevel([ball], { mechanics: [STRAIGHT] }));

    drag(simulation, 0, -5, 1.5);
    // Long enough for it to hang in the opening until it loses its own friction.
    wait(simulation, 12);
    expect(swallowed(simulation)).toBe(0);
    expect(simulation.state.objects[0]!.phase).toBe('standing');

    drag(simulation, 0, 12, 2);
    wait(simulation, 10);
    expect(at(simulation, 0)[0]).toBeGreaterThan(4.5);
  });
});

describe('a belt with corners', () => {
  test('turns what it carries, as the belt itself turns', () => {
    const simulation = start(openLevel([{ ...SUITCASE, x: -3, z: -10 }], { mechanics: [belt([[-4, -10], [6, -10], [6, 5]])] }));

    wait(simulation, 18);

    const { position: [x, y, z], rotation: [, turnY, , turnW] } = simulation.state.objects[0]!;
    expect(x).toBeCloseTo(6, 0);
    expect(z).toBeGreaterThan(-4);
    expect(y).toBeCloseTo(0.45, 1);
    // From heading along x to heading along z is a quarter turn.
    expect(Math.abs(2 * Math.atan2(turnY, turnW)) * (180 / Math.PI)).toBeGreaterThan(75);
    expect(Math.abs(2 * Math.atan2(turnY, turnW)) * (180 / Math.PI)).toBeLessThan(105);
  });

  test.each([
    { speed: 0.6, width: 2.4 },
    { speed: 1.5, width: 2.4 },
    { speed: 5, width: 3 },
  ])('that goes round carries many things for ever, at $speed m/s', ({ speed, width }) => {
    const things = [...row(7, -8, -14, 2.2), ...row(7, -7, -4, 2.2)];
    const simulation = start(openLevel(things, { mechanics: [belt(LOOP, { closed: true, speed, width })] }));

    expect(longestRest(simulation, things.length, 80)).toBeLessThan(1.5);
    things.forEach((_, index) => {
      const [x, y, z] = at(simulation, index);
      expect(Math.max(Math.abs(x) - 9, Math.abs(z + 9) - 5)).toBeLessThan(width / 2 + 0.1);
      expect(y).toBeLessThan(0.9);
    });
  });
});

describe('belts that join', () => {
  test('bring things together on a belt that goes round, and nothing gets stuck', () => {
    const feeders = [belt([[-15, -9], [-9, -9]], { width: 2.4 }), belt([[5, 6], [5, -4]], { width: 2.4 })];
    const things = [...row(3, -14.5, -9, 1.9), ...row(4, -6, -14, 2.6), ...[5, 3, 1].map((z) => ({ ...SUITCASE, x: 5, z }))];
    const simulation = start(openLevel(things, { mechanics: [...feeders, belt(LOOP, { closed: true, width: 2.4, speed: 1.2 })] }));

    expect(longestRest(simulation, things.length, 60)).toBeLessThan(3);

    things.forEach((_, index) => {
      const [x, , z] = at(simulation, index);
      const outside = Math.max(Math.abs(x) - 9, Math.abs(z + 9) - 5);
      expect(outside, `suitcase ${index}`).toBeLessThan(1.3);
      expect(outside, `suitcase ${index}`).toBeGreaterThan(-3);
    });
  });

  test('carry things from the end of one to the start of the next', () => {
    const simulation = start(openLevel(row(4, -11, -8, 2), { mechanics: [belt([[-12, -8], [-2, -8]], { speed: 2 }), belt([[-2, -8], [-2, 4]])] }));

    wait(simulation, 40);

    for (const index of [0, 1, 2, 3]) expect(at(simulation, index)[2]).toBeGreaterThan(4);
  });
});

const KINDS: LevelDraft['objects'] = { suitcase: { shape: 'box', size: [1.3, 0.9, 0.6], material: 'plastic' }, crate: { shape: 'box', size: [1, 1, 1], material: 'wood' } };

/** A Level with a loop, a belt that joins it and a belt with an open end. */
function airport(): LevelDraft {
  return {
    version: 1,
    world: 'test',
    seed: 11,
    timeLimit: 60,
    tierMass: [6],
    objects: KINDS,
    targets: ['suitcase'],
    layout: {
      width: 36,
      depth: 36,
      placements: [
        ...[-8, -5, -2, 1, 4].flatMap((x) => [{ kind: 'suitcase', x, z: -14 }, { kind: 'suitcase', x, z: -5 }]),
        ...[8, 4.5].map((z) => ({ kind: 'suitcase', x: 5, z })),
        ...[-10, -7, -4].map((x) => ({ kind: 'suitcase', x, z: 13 })),
        ...[-13, -10, 10, 13].map((x) => ({ kind: 'crate', x, z: 4 })),
      ],
    },
    mechanics: [
      { type: 'conveyor', path: [[-9, -14], [9, -14], [9, -5], [-9, -5]], closed: true, speed: 1.6 },
      { type: 'conveyor', path: [[5, 9], [5, -5]], speed: 1 },
      { type: 'conveyor', path: [[-12, 13], [6, 13]], speed: 1 },
    ],
  };
}

test('the Bot clears a Level full of belts', () => {
  const level = loadLevel(parseLevel(airport()));

  const { runs, passed } = proveLevel(physics, level, 11);

  expect(runs.map(({ result }) => result)).toEqual(['cleared', 'cleared', 'cleared', 'cleared', 'cleared']);
  expect(passed).toBe(true);
});

function conveyorOf(level: LevelDraft, index: number) {
  const mechanic = level.mechanics![index]!;
  if (mechanic.type !== 'conveyor') throw new Error('Not a conveyor');
  return mechanic;
}

function problemsOf(change: (level: LevelDraft) => void): readonly string[] {
  const level = structuredClone(airport());
  change(level);
  try {
    parseLevel(level);
  } catch (error) {
    if (error instanceof LevelError) return error.message.split('\n');
    throw error;
  }
  return [];
}

describe('a Level file', () => {
  test('is fine as it is', () => {
    expect(problemsOf(() => {})).toEqual([]);
  });

  test.each<[string, RegExp, (level: LevelDraft) => void]>([
    ['leaves the Level', /^mechanics\[0\]\.path: must stay from -\d/, (level) => (conveyorOf(level, 0).path = [[-9, -17], [9, -17], [9, -5], [-9, -5]])],
    ['drops things out of reach', /^mechanics\[2\]\.path: must stay from .* beyond an open end/, (level) => (conveyorOf(level, 2).path = [[-12, 13], [15, 13]])],
    ['goes round between two points', /^mechanics\[2\]\.path: needs at least 3 points to go round/, (level) => (conveyorOf(level, 2).closed = true)],
    ['turns too sharply', /^mechanics\[0\]\.path\[\d\]: turns too sharply for a belt 2.4 m wide/, (level) => (conveyorOf(level, 0).corner = 1)],
    ['runs into a wall', /^mechanics\[2\]\.path: runs into the wall at obstacles\[0\]/, (level) => (level.obstacles = [{ type: 'wall', x: 2, z: 12, length: 4 }])],
    ['is blocked by an object', /^layout\.placements\[19\]: the "crate" stands in the way of the belt at mechanics\[2\]/, (level) => level.layout.placements.push({ kind: 'crate', x: 3, z: 11.5 })],
    ['overlaps itself', /^mechanics\[2\]\.path: overlaps itself/, (level) => (conveyorOf(level, 2).path = [[-15, 7], [0, 7], [0, 14], [-11, 14], [-11, 2]])],
    ['crosses another', /^mechanics\[2\]\.path: overlaps the belt at mechanics\[1\]/, (level) => (conveyorOf(level, 2).path = [[-12, 6], [10, 6]])],
  ])('is refused if a belt %s', (_, message, change) => {
    expect(problemsOf(change)).toContainEqual(expect.stringMatching(message));
  });

  test('may end one belt on another', () => {
    // As the second belt does on the first, and here at a slant.
    expect(problemsOf((level) => (conveyorOf(level, 1).path = [[5, 9], [2, -5]]))).toEqual([]);
  });
});

const wall = (x: number, z: number, length: number, turn = 0) => ({ type: 'wall', x, z, length, turn, look: 'stone' }) as const;

/** A Level with a closed room in its far corner, and a suitcase to swallow on a belt. */
function besideRoom(x: number, z: number, path: readonly Spot[], closed = false) {
  return openLevel([{ ...SUITCASE, x, z }], { targets: ['suitcase'], obstacles: [wall(12, -6, 16), wall(4, -13, 14, 90)], mechanics: [belt(path, { closed, width: 2 })] });
}

describe('the route check', () => {
  test('knows that a belt can bring things out of a place that the hole cannot get to, and take them into one', () => {
    expect(findRouteProblems(besideRoom(1, 10, [[0, 10], [10, 10]]))).toEqual([]);
    expect(findRouteProblems(besideRoom(10, -9, [[10, -10], [10, 6]]))).toEqual([]);
    expect(findRouteProblems(besideRoom(10, 5, [[10, 6], [10, -10]]))).toEqual([expect.objectContaining({ path: ['targets', 0] })]);
  });

  test('knows that a switch can send things to either end, and that they stay there', () => {
    // The end of the first is within reach and its start is not, as the hole can find out only by turning it round.
    const out: readonly Spot[] = [[10, -10], [10, 6]];
    const withSwitch = (path: readonly Spot[]) => {
      const level = besideRoom(10, -9, path);
      return { ...level, mechanics: level.mechanics!.map((mechanic) => ({ ...mechanic, switch: { x: 0, z: 4 } }) as typeof mechanic) };
    };
    expect(findRouteProblems(besideRoom(10, -9, out))).toEqual([]);
    expect(findRouteProblems(withSwitch(out))).toEqual([expect.objectContaining({ path: ['targets', 0] })]);

    const open = withSwitch([[0, 10], [10, 10]]);
    expect(findRouteProblems({ ...open, objects: open.objects.map((spec) => ({ ...spec, x: 1, z: 10 })) })).toEqual([]);
  });

  test('judges something that goes round by the whole of its belt', () => {
    expect(findRouteProblems(besideRoom(12, -12, [[8, -12], [16, -12], [16, 6], [8, 6]], true))).toEqual([]);
    expect(findRouteProblems(besideRoom(12, -12, [[8, -16], [16, -16], [16, -10], [8, -10]], true))).toEqual([expect.objectContaining({ path: ['targets', 0] })]);
  });
});
