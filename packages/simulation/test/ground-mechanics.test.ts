import { describe, expect, test } from 'vitest';
import { findMassProblems, loadLevel, parseLevel, proveLevel, type LevelDraft, type MechanicSettings, type ObjectSpec, type Obstacle, type Simulation } from '../src/index.ts';
import { belt, CUBE, drag, openLevel, physics, start, swallowed, wait } from './play.ts';

type Of<Type extends MechanicSettings['type']> = Extract<MechanicSettings, { type: Type }>;

/** Too small to count as steering, but it starts the timer. */
const NUDGE = { x: 1e-6, z: 0 };
const BARREL: ObjectSpec = { kind: 'barrel', shape: 'cylinder', size: [0.9, 1.1, 0.9], x: 0, z: 0 };
const BOULDER: ObjectSpec = { kind: 'boulder', shape: 'box', size: [4, 4, 4], x: 0, z: 0 };
const CHAIR: ObjectSpec = { kind: 'chair', shape: 'box', size: [1, 2, 1], x: 0, z: 0 };
const HAUNT: Of<'haunt'> = { type: 'haunt', ghosts: 1, kinds: ['chair'], first: 1, rest: 1, warning: 1.5, distance: 5, speed: 2 };

function placeOf({ state }: Simulation, index = 0): { x: number; z: number } {
  const { position } = state.objects[index]!;
  return { x: position[0], z: position[2] };
}

function begin(objects: readonly ObjectSpec[], mechanic: MechanicSettings): Simulation {
  const simulation = start(openLevel(objects, { mechanics: [mechanic] }));
  simulation.step(NUDGE);
  return simulation;
}

/** How far past the place it was dragged to a hole slides. */
function past(settings: Of<'ice'>): number {
  const simulation = start(openLevel([], { mechanics: [settings] }));
  let furthest = 0;
  drag(simulation, 6, 0, 1);
  wait(simulation, 4, () => (furthest = Math.max(furthest, simulation.state.hole.x)));
  return furthest - 6;
}

/** The messages that a Level with one Mechanic is refused with. */
function problemsOf(mechanic: object): string[] {
  const level: LevelDraft = {
    version: 1, world: 'testing ground', seed: 1, timeLimit: 60, tierMass: [],
    objects: { crate: { shape: 'box', size: [1, 1, 1], material: 'wood' } },
    targets: ['crate'],
    layout: { width: 40, depth: 40, placements: [{ kind: 'crate', x: 0, z: 0 }] },
    mechanics: [mechanic as never],
  };
  try {
    parseLevel(level);
    return [];
  } catch (error) {
    return String((error as Error).message).split('\n');
  }
}

describe('ice', () => {
  const ICE: Of<'ice'> = { type: 'ice', ice: [{ x: 0, z: 0, width: 30, depth: 30, turn: 0 }], grip: 3 };

  test('lets the hole glide past where it was steered, and then come to rest there', () => {
    const simulation = start(openLevel([], { mechanics: [ICE] }));
    let furthest = 0;
    drag(simulation, 6, 0, 1);
    wait(simulation, 4, () => (furthest = Math.max(furthest, simulation.state.hole.x)));
    expect(furthest).toBeGreaterThan(6.2);
    expect(furthest).toBeLessThan(8.5);
    expect(simulation.state.hole.x).toBeCloseTo(6, 1);
  });

  test('slides further with less grip, and not at all beside it', () => {
    expect(past(ICE)).toBeGreaterThan(past({ ...ICE, grip: 8 }));
    expect(past({ ...ICE, ice: [{ x: 0, z: 14, width: 30, depth: 6, turn: 0 }] })).toBeLessThan(0.01);
  });

  test('slows a slide down gradually once the player lets go', () => {
    const simulation = start(openLevel([], { mechanics: [ICE] }));
    drag(simulation, 6, 0, 1);
    let last = simulation.state.hole.x;
    const speeds: number[] = [];
    wait(simulation, 1, () => {
      const { x } = simulation.state.hole;
      speeds.push((x - last) * 60);
      last = x;
    });
    expect(speeds[0]).toBeGreaterThan(5);
    // It still moves the same way half a second later, and never loses its speed all at once.
    expect(speeds[30]).toBeGreaterThan(1);
    for (const [index, speed] of speeds.slice(1).entries()) expect(speeds[index]! - speed).toBeLessThan(0.5);
  });

  test('stops as anywhere else once it has slid onto snow, wherever the ice ends', () => {
    for (const far of [4, 5, 5.8, 6.2, 8]) {
      const simulation = start(openLevel([], { mechanics: [{ ...ICE, ice: [{ x: 0, z: 0, width: 12, depth: 12, turn: 0 }], grip: 1.5 }] }));
      let furthest = 0;
      drag(simulation, far, 0, 0.8);
      wait(simulation, 6, () => (furthest = Math.max(furthest, simulation.state.hole.x)));
      expect(simulation.state.hole.x, `steered to ${far}`).toBeCloseTo(far, 1);
      if (far > 6) expect(furthest).toBeLessThan(far + 0.01);
      simulation.free();
    }
  });

  test('never strands the hole at a wall or an edge: it leaves again as soon as it is steered away', () => {
    const wall: Obstacle = { type: 'wall', x: 8, z: 0, length: 16, turn: 90, look: 'stone' };
    for (const [x, z] of [[60, 0], [60, 60], [-60, 0], [-60, -60], [0, 60]] as const) {
      const simulation = start(openLevel([], { obstacles: [wall], mechanics: [{ ...ICE, ice: [{ x: 0, z: 0, width: 40, depth: 40, turn: 0 }], grip: 1.5 }] }));
      drag(simulation, x, z, 2);
      wait(simulation, 4);
      const { hole } = simulation.state;
      drag(simulation, -Math.sign(x) * 5, -Math.sign(z) * 5, 1);
      wait(simulation, 5);
      const { hole: after } = simulation.state;
      expect(after.x - hole.x, `from ${x}, ${z}`).toBeCloseTo(-Math.sign(x) * 5, 0);
      expect(after.z - hole.z, `from ${x}, ${z}`).toBeCloseTo(-Math.sign(z) * 5, 0);
      simulation.free();
    }
  });

  test('has round corners, and says while the hole is on it', () => {
    const simulation = start(openLevel([], { mechanics: [{ ...ICE, ice: [{ x: 6, z: 6, width: 12, depth: 12, turn: 0 }] }] }));
    expect(simulation.state.isSliding).toBe(false);
    drag(simulation, 6, 6, 1);
    wait(simulation, 3);
    expect(simulation.state.isSliding).toBe(true);
  });

  test('is not faster than the hole can go', () => {
    const simulation = start(openLevel([], { mechanics: [ICE] }));
    simulation.step({ x: 14, z: 0 });
    let last = simulation.state.hole.x;
    wait(simulation, 2, () => {
      expect((simulation.state.hole.x - last) * 60).toBeLessThanOrEqual(simulation.state.topSpeed + 1e-6);
      last = simulation.state.hole.x;
    });
  });
});

describe('a current', () => {
  const CURRENT: Of<'current'> = { type: 'current', streams: [{ path: [[-12, -8], [12, -8]], closed: false, corner: 5, width: 4 }], speed: 1.5, heaviest: 30 };

  test('takes light things along and leaves them at its end, and leaves heavy ones where they are', () => {
    const simulation = begin([{ ...BARREL, x: -10, z: -8 }, { ...BARREL, z: 4 }, { ...BOULDER, x: 4, z: 12 }], CURRENT);
    wait(simulation, 4);
    expect(placeOf(simulation).x).toBeGreaterThan(-6);
    expect(placeOf(simulation, 1).x).toBeCloseTo(0, 2);
    wait(simulation, 22);
    const { x } = placeOf(simulation);
    expect(x).toBeGreaterThan(11.5);
    wait(simulation, 2);
    expect(placeOf(simulation).x).toBeCloseTo(x, 1);
  });

  test('moves nothing before the player begins, nor anything too heavy', () => {
    const waiting = start(openLevel([{ ...BARREL, x: -10, z: -8 }], { mechanics: [CURRENT] }));
    wait(waiting, 3);
    expect(placeOf(waiting).x).toBeCloseTo(-10, 2);
    const heavy = begin([{ ...BOULDER, x: -6, z: -8 }], CURRENT);
    wait(heavy, 5);
    expect(placeOf(heavy).x).toBeCloseTo(-6, 1);
  });

  test('that is closed takes things round and round', () => {
    const simulation = begin([{ ...BARREL, x: 0, z: -10 }], { ...CURRENT, speed: 2.5, streams: [{ path: [[-9, -10], [9, -10], [9, 6], [-9, 6]], closed: true, corner: 5, width: 4 }] });
    const seen = new Set<string>();
    wait(simulation, 40, () => {
      const { x, z } = placeOf(simulation);
      seen.add(`${Math.sign(Math.round(x / 9))} ${Math.sign(Math.round((z + 2) / 8))}`);
    });
    for (const side of ['1 0', '-1 0', '0 1', '0 -1']) expect(seen).toContain(side);
  });
});

describe('a drifting Target can always be reached', () => {
  const LIGHT: Of<'current'> = { type: 'current', streams: [], speed: 4, heaviest: 30 };
  /** Barrels at the start of a stream along z = -11, which is well away from the hole. */
  const QUEUE = [-12, -10, -8, -6].flatMap((x) => [-12.2, -11, -9.8].map((z) => ({ ...BARREL, x, z })));

  test.each([
    ['a wall', [[-14, -11], [14, -11]], [{ x: 6, z: -11, turn: 90 }]],
    ['a corner between walls', [[-14, -11], [0, -11], [6, -18]], [{ x: 6, z: -13, turn: 90 }, { x: 0, z: -18, turn: 0 }]],
  ] as const)('where a stream runs into %s, even by the widest hole', (_name, path, walls) => {
    // The crate is enough to reach the last Tier.
    const simulation = start(openLevel([...QUEUE, { ...CUBE, z: 5 }], {
      mechanics: [{ ...LIGHT, streams: [{ path: path.map(([x, z]): [number, number] => [x, z]), closed: false, corner: 3, width: 5 }] }],
      obstacles: walls.map((wall) => ({ type: 'wall', length: 14, look: 'stone', ...wall })),
      tierMass: [0.1, 0.1, 0.1, 0.1, 0.1], width: 60, depth: 60,
    }));
    drag(simulation, 0, 5, 1);
    wait(simulation, 25);
    expect(simulation.state).toMatchObject({ tier: 6 });
    expect(swallowed(simulation)).toBe(1);
    // They did get to the wall, and queue in front of it.
    expect(Math.max(...QUEUE.map((_, index) => placeOf(simulation, index).x))).toBeGreaterThan(2);
    // As far into the corner as the walls let it.
    drag(simulation, -8, -16, 4);
    drag(simulation, 14, 0, 4);
    drag(simulation, 0, -10, 4);
    wait(simulation, 4);
    expect(swallowed(simulation)).toBe(1 + QUEUE.length);
    simulation.free();
  }, 60_000);

  test.each([
    ['at the edge of the Level', [[-14, -11], [20, -11]]],
    ['in a corner of the Level', [[-14, -11], [2, -11], [20, -20]]],
  ] as const)('where a stream ends %s', (_name, path) => {
    const mechanics = [{ ...LIGHT, streams: [{ path: path.map(([x, z]): [number, number] => [x, z]), closed: false, corner: 5, width: 5 }] }];
    const simulation = start(openLevel([], { mechanics, objects: QUEUE, targets: [BARREL.kind] }));
    simulation.step(NUDGE);
    wait(simulation, 30);
    expect(swallowed(simulation)).toBe(0);
    const [endX, endZ] = path.at(-1)!;
    // The hole goes to where they were left, and sweeps the edges beside it.
    drag(simulation, endX, endZ, 4);
    for (const [x, z] of [[0, 7], [0, -14], [0, 7], [-7, 0], [7, 0]] as const) drag(simulation, x, z, 3);
    wait(simulation, 1);
    expect(swallowed(simulation)).toBe(QUEUE.length);
    simulation.free();
  }, 60_000);
});

describe('waves', () => {
  const WAVES: Of<'waves'> = { type: 'waves', shore: 8, reach: 22, first: 4, every: 14, warning: 2.5, speed: 2.6, heaviest: 30 };
  // The Level is 40 m deep, so the shore is at z = -12 and the highest water at z = 2.

  test('are announced, run up to where they turn, and go back to the shore', () => {
    const simulation = begin([], WAVES);
    wait(simulation, 1);
    expect(simulation.state.waves).toMatchObject({ way: 0, coming: 0, count: 0 });
    wait(simulation, 1);
    expect(simulation.state.waves!.coming).toBeGreaterThan(1.5);
    let highest = -Infinity;
    const ways = new Set<number>();
    wait(simulation, 11, () => {
      highest = Math.max(highest, simulation.state.waves!.front);
      ways.add(simulation.state.waves!.way);
    });
    const { depth } = { depth: 40 };
    expect(highest).toBeCloseTo(-depth / 2 + 22, 1);
    expect([...ways].toSorted()).toEqual([-1, 0, 1]);
    expect(simulation.state.waves).toMatchObject({ count: 1, way: 0 });
    expect(simulation.state.waves!.front).toBeCloseTo(-depth / 2 + 8, 1);
  });

  test('wash light things in, take them out again, and leave what is higher up the beach', () => {
    const simulation = begin([{ ...BARREL, z: -13 }, { ...BARREL, x: 6, z: 8 }, { ...BOULDER, x: -10, z: -10 }], WAVES);
    let furthest = -Infinity;
    wait(simulation, 14, () => (furthest = Math.max(furthest, placeOf(simulation).z)));
    expect(furthest).toBeGreaterThan(-8);
    expect(placeOf(simulation).z).toBeLessThan(furthest - 1.5);
    expect(placeOf(simulation, 1).z).toBeCloseTo(8, 2);
    expect(placeOf(simulation, 2).z).toBeCloseTo(-10, 1);
  });

  test('leave whatever they take out at rest between waves, where the hole can swallow it', () => {
    const places = [{ x: -9, z: -11 }, { x: -3, z: -8 }, { x: 3, z: -4 }, { x: 9, z: -11.5 }];
    const ball: ObjectSpec = { kind: 'ball', shape: 'sphere', size: [1.2, 1.2, 1.2], x: 0, z: 0 };
    for (const each of [BARREL, CUBE, ball]) {
      const simulation = begin(places.map((place) => ({ ...each, ...place })), { ...WAVES, every: 20 });
      // Three waves come and go.
      wait(simulation, 55);
      expect(simulation.state.waves).toMatchObject({ way: 0, coming: 0, count: 3 });
      const atSea = places.map((_, index) => index).filter((index) => placeOf(simulation, index).z < -12);
      expect(atSea.length, each.kind).toBeGreaterThan(0);
      const [first] = atSea;
      const { x, z } = placeOf(simulation, first);
      expect(z, each.kind).toBeGreaterThan(-20);
      const { hole } = simulation.state;
      drag(simulation, x - hole.x, z - hole.z, 2);
      wait(simulation, 3);
      expect(simulation.state.objects[first!]!.phase, each.kind).toBe('swallowed');
    }
  });
});

describe('ghosts', () => {
  test('float to a piece, warn, and then move it without tipping it over', () => {
    const simulation = begin([{ ...CHAIR, x: 8, z: 8 }, { ...BARREL, x: -8, z: 8 }], HAUNT);
    const phases: string[] = [];
    let warned = 0;
    wait(simulation, 14, () => {
      const [ghost] = simulation.state.ghosts;
      if (phases.at(-1) !== ghost!.phase) phases.push(ghost!.phase);
      if (ghost!.phase === 'warning' && phases.length === 3) {
        warned += 1;
        expect(placeOf(simulation)).toEqual({ x: expect.closeTo(8, 1), z: expect.closeTo(8, 1) });
      }
    });
    expect(phases.slice(0, 5)).toEqual(['resting', 'floating', 'warning', 'moving', 'resting']);
    expect(warned).toBeGreaterThanOrEqual(85);
    expect(warned).toBeLessThanOrEqual(91);
    const { x, z } = placeOf(simulation);
    expect(Math.hypot(x - 8, z - 8)).toBeGreaterThan(1);
    expect(simulation.state.objects[0]!.position[1]).toBeCloseTo(1, 1);
    expect(placeOf(simulation, 1)).toEqual({ x: expect.closeTo(-8, 1), z: expect.closeTo(8, 1) });
  });

  test('let go when the hole comes near, which then swallows the piece', () => {
    const simulation = begin([{ ...CHAIR, x: 0, z: -9, size: [1, 1, 1] }], { ...HAUNT, first: 0, warning: 8 });
    wait(simulation, 6);
    expect(simulation.state.ghosts[0]).toMatchObject({ phase: 'warning', object: 0 });
    drag(simulation, 0, -9, 1.5);
    expect(simulation.state.ghosts[0]).toMatchObject({ phase: 'resting', object: null });
    wait(simulation, 2);
    expect(swallowed(simulation)).toBe(1);
  });

  test('do the same every time with the same seed', () => {
    expect(haunted()).toEqual(haunted());
  });
});

/** Where four chairs are after ghosts have had them for a while. */
function haunted(): unknown {
  const simulation = begin([0, 1, 2, 3].map((index) => ({ ...CHAIR, x: index * 4 - 8, z: 8 })), { ...HAUNT, ghosts: 2 });
  wait(simulation, 20);
  return simulation.state.objects.map(({ position }) => position);
}

describe('a switch', () => {
  const switched = { ...belt([[-5, -8], [5, -8]]), switch: { x: 0, z: 8 } };

  test('turns a belt round each time that the hole passes over it', () => {
    const simulation = start(openLevel([{ ...CUBE, z: -8 }], { mechanics: [switched] }));
    wait(simulation, 2);
    const there = placeOf(simulation).x;
    expect(there).toBeGreaterThan(1);
    expect(simulation.state.belts).toEqual([{ mechanic: 0, isReversed: false, switched: 0 }]);
    drag(simulation, 0, 8, 1.5);
    wait(simulation, 2);
    expect(simulation.state.belts).toEqual([{ mechanic: 0, isReversed: true, switched: 1 }]);
    expect(placeOf(simulation).x).toBeLessThan(there + 1);
    wait(simulation, 8);
    expect(placeOf(simulation).x).toBeLessThan(-4.5);
    drag(simulation, 0, -4, 1);
    wait(simulation, 1);
    drag(simulation, 0, 4, 1);
    wait(simulation, 1);
    expect(simulation.state.belts[0]).toMatchObject({ isReversed: false, switched: 2 });
  });

  test('is not used by a hole that starts on it, until that has left it and come back', () => {
    const simulation = start(openLevel([], { mechanics: [{ ...switched, switch: { x: 0, z: 0 } }] }));
    wait(simulation, 1);
    drag(simulation, 0, 6, 1);
    expect(simulation.state.belts[0]).toMatchObject({ isReversed: false, switched: 0 });
    drag(simulation, 0, -6, 1);
    wait(simulation, 1);
    expect(simulation.state.belts[0]).toMatchObject({ isReversed: true, switched: 1 });
  });

  test('can be shared by belts, which then all turn round at once', () => {
    const other = { ...belt([[-5, -14], [5, -14]]), switch: switched.switch };
    const simulation = start(openLevel([], { mechanics: [switched, other] }));
    drag(simulation, 0, 8, 1.5);
    wait(simulation, 1);
    expect(simulation.state.belts).toEqual([0, 1].map((mechanic) => ({ mechanic, isReversed: true, switched: 1 })));
  });

  test('is not needed: a belt without one has no state to show', () => {
    expect(start(openLevel([], { mechanics: [belt([[-5, -8], [5, -8]])] })).state.belts).toEqual([]);
  });
});

describe('settings that make no sense are refused', () => {
  test.each([
    [{ type: 'ice', ice: [{ x: 30, z: 0, width: 5, depth: 5 }] }, 'has its middle outside the Level'],
    [{ type: 'ice', ice: [] }, 'must have at least one sheet of ice'],
    [{ type: 'current', streams: [{ path: [[0, 0], [30, 0]] }] }, 'is outside the Level'],
    [{ type: 'current', streams: [{ path: [[-8, 0], [0, 0], [-8, 1]] }] }, 'turns too sharply'],
    [{ type: 'current', streams: [{ path: [[-8, 0], [8, 0]], closed: true }] }, 'needs at least 3 points'],
    [{ type: 'waves', shore: 10, reach: 8 }, 'must be more than the 10 m to the shore'],
    [{ type: 'waves', shore: 10, reach: 60 }, 'must be at most 40'],
    [{ type: 'waves', shore: 8, reach: 38, every: 8 }, 'must be at least'],
    [{ type: 'haunt', kinds: ['sofa'] }, `"sofa" is not one of this Level's objects`],
    [{ type: 'conveyor', path: [[-5, 5], [5, 5]], speed: 1, switch: { x: 25, z: 0 } }, 'is out of reach of the hole'],
    [{ type: 'conveyor', path: [[-18.5, 5], [5, 5]], speed: 1, switch: { x: 0, z: 0 } }, 'must stay from'],
  ])('%j', (mechanic, message) => {
    expect(problemsOf(mechanic).join('\n')).toContain(message);
  });
});

test('the Bot can clear a Level with belts that switches turn round, which passes the enough-mass check', () => {
  const crates = Array.from({ length: 14 }, (_, index) => ({ ...CUBE, x: ((index * 7) % 26) - 13, z: index < 5 ? -8 : ((index * 11) % 20) - 4 }));
  const mechanics: MechanicSettings[] = [
    { ...belt([[-14, -8], [14, -8]], { speed: 1.5 }), switch: { x: 0, z: -4 } },
    { ...belt([[-12, 9], [12, 9], [12, 16], [-12, 16]], { closed: true, speed: 1.5 }), switch: { x: 0, z: 5 } },
  ];
  const level = openLevel(crates, { timeLimit: 60, targets: [CUBE.kind], tierMass: [6], mechanics });
  expect(findMassProblems(level)).toEqual([]);
  expect(proveLevel(physics, level, 3)).toMatchObject({ passed: true });
}, 60_000);

test('the Bot can clear a Level on ice', () => {
  const crates = Array.from({ length: 10 }, (_, index) => ({ ...CUBE, x: ((index * 7) % 26) - 13, z: ((index * 11) % 26) - 13 }));
  const level = openLevel(crates, { timeLimit: 60, targets: [CUBE.kind], mechanics: [{ type: 'ice', ice: [{ x: 0, z: 0, width: 40, depth: 40, turn: 0 }], grip: 3 }] });
  expect(proveLevel(physics, level, 3)).toMatchObject({ passed: true });
}, 60_000);

test('the Bot can clear a Level with waves', () => {
  // Some lie in the sea, some where the waves reach and some above them.
  const crates = Array.from({ length: 10 }, (_, index) => ({ ...CUBE, x: ((index * 7) % 26) - 13, z: ((index * 11) % 30) - 16 }));
  const waves: MechanicSettings = { type: 'waves', shore: 8, reach: 24, first: 4, every: 14, warning: 2.5, speed: 3, heaviest: 20 };
  const level = openLevel(crates, { timeLimit: 60, targets: [CUBE.kind], mechanics: [waves] });
  expect(proveLevel(physics, level, 3)).toMatchObject({ passed: true });
}, 60_000);

const REEF: LevelDraft = {
  version: 1, world: 'testing ground', seed: 7, timeLimit: 60, tierMass: [5],
  objects: {
    clownfish: { shape: 'box', size: [1, 1, 1.1], material: 'soft' },
    chest: { shape: 'box', size: [1.7, 1.6, 1.7], material: 'wood' },
    rock: { shape: 'box', size: [4, 4, 4], material: 'stone' },
  },
  targets: ['clownfish', 'chest'],
  mechanics: [{ type: 'current', streams: [{ path: [[-12, -8], [0, -5], [12, -8]] }, { path: [[-9, 4], [9, 4], [9, 12], [-9, 12]], closed: true, corner: 3, width: 3 }], speed: 1.8 }],
  layout: {
    width: 32,
    depth: 32,
    placements: [
      ...Array.from({ length: 8 }, (_, index) => ({ kind: 'clownfish', x: -11 + index * 2, z: -7 })),
      ...Array.from({ length: 7 }, (_, index) => ({ kind: 'clownfish', x: -8 + index * 2.6, z: 4 })),
      { kind: 'chest', x: -10, z: -8 },
      { kind: 'chest', x: 0, z: 12 },
      { kind: 'rock', x: 12, z: 0 },
    ],
  },
};

test('the Bot can clear a Level with currents, which passes the enough-mass check', () => {
  const level = loadLevel(parseLevel(REEF));
  expect(findMassProblems(level)).toEqual([]);
  expect(proveLevel(physics, level, REEF.seed)).toMatchObject({ passed: true });
}, 60_000);
