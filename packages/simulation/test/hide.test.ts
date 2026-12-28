import { describe, expect, test } from 'vitest';
import {
  findHidden, findMassProblems, findRadarTargets, findRouteProblems, loadLevel, parseLevel, proveLevel, type LevelFile, type LevelSpec, type MechanicSettings, type ObjectSpec, type Simulation,
} from '../src/index.ts';
import { belt, drag, openLevel, physics, start, wait } from './play.ts';

type Hide = Extract<MechanicSettings, { type: 'hide' }>;

const HIDE: Hide = { type: 'hide', under: ['blanket', 'bed'], moved: 0.4, leap: 0.8 };
const BLANKET: ObjectSpec = { kind: 'blanket', shape: 'box', size: [1.6, 0.8, 1], x: 0, z: -8 };
const BED: ObjectSpec = { kind: 'bed', shape: 'box', size: [4, 1.6, 5], x: 0, z: -8 };
const SOCK: ObjectSpec = { kind: 'sock', shape: 'box', size: [0.5, 0.3, 0.3], x: 0, z: -8 };

const play = (objects: readonly ObjectSpec[], hide: Partial<Hide> = {}, level: Partial<LevelSpec> = {}, seed = 1) =>
  start(openLevel(objects, { mechanics: [{ ...HIDE, ...hide }], ...level }), seed);
const at = ({ state }: Simulation, index: number) => state.objects[index]!;
const away = (simulation: Simulation, index: number) => {
  const { position: [x, , z] } = at(simulation, index);
  return Math.hypot(x - simulation.state.hole.x, z - simulation.state.hole.z);
};

describe('something under furniture', () => {
  test('is hidden from the very start, and the furniture shows that it hides something', () => {
    const { state } = play([BLANKET, SOCK, { ...SOCK, x: 5 }]);

    expect(state.objects.map(({ isHidden }) => isHidden)).toEqual([false, true, false, false]);
    expect(state.hiding).toEqual([0]);
  });

  test('stays hidden, and neither it nor its furniture moves, while the hole is elsewhere or too small', () => {
    const simulation = play([BED, SOCK, { ...SOCK, x: 1.6, z: -6 }, { ...SOCK, x: -1, z: -9 }]);
    const before = simulation.state.objects.map(({ position }) => position);

    wait(simulation, 2);
    expect(simulation.awake).toBe(0);
    // Under the bed, back and forth, right beneath what hides there.
    drag(simulation, 0, -8, 2);
    drag(simulation, 1.6, 2, 1);
    drag(simulation, -2.6, -3, 1);
    wait(simulation, 1);

    simulation.state.objects.slice(0, 4).forEach(({ position, isHidden, phase }, index) => {
      expect(phase).toBe('standing');
      expect(isHidden).toBe(index > 0);
      expect(Math.hypot(...position.map((value, axis) => value - before[index]![axis]!))).toBeLessThan(0.1);
    });
  });

  test('never pushes the furniture above it, however much is there', () => {
    const under = [-1.2, -0.4, 0.4, 1.2].flatMap((x) => [-9.5, -8.5, -7.5, -6.5].map((z) => ({ ...SOCK, size: [0.7, 1.5, 0.9] as const, x, z })));
    const [full, empty] = [play([BED, ...under]), play([BED])];
    for (const simulation of [full, empty]) wait(simulation, 5);

    expect(full.state.hiding).toEqual([0]);
    expect(at(full, 0).position).toEqual(at(empty, 0).position);
    expect(at(full, 0).rotation).toEqual(at(empty, 0).rotation);
  });

  test('counts in the Target list while it is hidden, and Radar points to it', () => {
    const simulation = play([BLANKET, SOCK, { ...SOCK, x: 9, z: 9 }], {}, { targets: ['sock'] });

    expect(simulation.state.targets).toEqual([{ kind: 'sock', total: 2, remaining: 2 }]);
    expect(findRadarTargets(simulation.state).map(({ isHidden }) => isHidden)).toEqual([true, false]);
  });
});

describe('once the furniture is swallowed', () => {
  test('what was beneath it leaps out, lands on clear ground and can be swallowed', () => {
    for (let seed = 1; seed <= 10; seed += 1) {
      const simulation = play([BLANKET, { ...SOCK, x: -0.4 }, { ...SOCK, x: 0.4 }], {}, {}, seed);
      drag(simulation, 0, -8, 1.6);
      for (let tick = 0; tick < 120 && at(simulation, 0).phase === 'standing'; tick += 1) simulation.step();
      // It is seen at once, while the furniture still falls.
      wait(simulation, 0.05);
      expect(at(simulation, 0).phase).toBe('falling');
      expect([1, 2].map((index) => at(simulation, index).isHidden)).toEqual([false, false]);
      expect(simulation.state.hiding).toEqual([]);
      wait(simulation, 1.5);

      for (const index of [1, 2]) {
        expect(at(simulation, index).phase, `seed ${seed}`).toBe('standing');
        expect(at(simulation, index).position[1]).toBeCloseTo(0.15, 1);
        expect(away(simulation, index)).toBeGreaterThan(1.5);
      }
      const { position: [x, , z] } = at(simulation, 1);
      drag(simulation, x - simulation.state.hole.x, z - simulation.state.hole.z, 1.5);
      wait(simulation, 1);
      expect(at(simulation, 1).phase, `seed ${seed}`).toBe('swallowed');
      simulation.free();
    }
  });

  test('it moves smoothly, without jumping from one place to another', () => {
    const simulation = play([BLANKET, SOCK]);
    let furthest = 0;
    let highest = 0;
    drag(simulation, 0, -8, 1.6);
    wait(simulation, 2, () => {
      const { position, previous } = at(simulation, 1);
      furthest = Math.max(furthest, Math.hypot(...position.map((value, axis) => value - previous.position[axis]!)));
      highest = Math.max(highest, position[1]);
    });

    expect(furthest).toBeGreaterThan(0.02);
    expect(furthest).toBeLessThan(0.25);
    expect(highest).toBeGreaterThan(0.6);
  });

  test('several land apart from each other, and clear of walls, other objects and the edge', () => {
    const socks = [-0.55, 0, 0.55].flatMap((x) => [-0.3, 0.3].map((z) => ({ ...SOCK, x: 17 + x, z: -17.2 + z })));
    const block: ObjectSpec = { kind: 'block', shape: 'box', size: [3, 1, 1.2], x: 16, z: -14.4 };
    const wall = { type: 'wall', x: 13.5, z: -17, length: 5, turn: 90, look: 'stone' } as const;
    for (let seed = 1; seed <= 8; seed += 1) {
      const simulation = play([{ ...BLANKET, x: 17, z: -17.2 }, ...socks, block], {}, { obstacles: [wall] }, seed);
      drag(simulation, 18.6, -8, 3);
      drag(simulation, 0, -9.2, 2.5);
      drag(simulation, -1.6, 0, 1.5);
      wait(simulation, 2);

      expect(at(simulation, 0).phase).toBe('swallowed');
      const left = simulation.state.objects.slice(1, 7).filter(({ phase }) => phase === 'standing');
      expect(left.length, `seed ${seed}`).toBeGreaterThan(3);
      left.forEach(({ position: [x, y, z] }, index) => {
        expect(y).toBeLessThan(0.3);
        expect(x, `seed ${seed}`).toBeGreaterThan(13.8);
        expect(Math.max(x, -z)).toBeLessThan(20);
        expect(Math.abs(x - 16) < 1.5 && Math.abs(z + 14.4) < 0.6).toBe(false);
        for (const other of left.slice(index + 1)) expect(Math.hypot(x - other.position[0], z - other.position[2])).toBeGreaterThan(0.3);
      });
      simulation.free();
    }
  });
});

describe('once the furniture is moved', () => {
  const moving = belt([[-4.5, -8], [4.5, -8]], { width: 6 });

  test('what was beneath it comes out from under it, without pushing it', () => {
    const [full, empty] = [[BLANKET, SOCK], [BLANKET]].map((objects) => start(openLevel(objects, { mechanics: [HIDE, moving] })));
    const same = () => expect(at(full!, 0).position).toEqual(at(empty!, 0).position);

    for (let tick = 0; tick < 60; tick += 1) {
      for (const simulation of [full!, empty!]) simulation.step();
      same();
      const moved = at(full!, 0).position[0];
      if (moved < 0.39) expect(at(full!, 1).isHidden).toBe(true);
      if (moved > 0.45) expect(at(full!, 1).isHidden).toBe(false);
    }
    expect(at(full!, 1).isHidden).toBe(false);
    expect(at(empty!, 0).position[0]).toBeGreaterThan(0.5);
  });

  test('a Level decides how far that is', () => {
    const simulation = start(openLevel([BLANKET, SOCK], { mechanics: [{ ...HIDE, moved: 2 }, moving] }));
    wait(simulation, 1.2);

    expect(at(simulation, 0).position[0]).toBeGreaterThan(0.6);
    expect(at(simulation, 1).isHidden).toBe(true);
  });
});

const reach = (leap: number) => {
  const simulation = play([BLANKET, SOCK], { leap });
  drag(simulation, 0, -8, 1.6);
  wait(simulation, 1.6);
  return away(simulation, 1);
};

test('a Level decides how far from the hole things land', () => {
  expect(reach(4)).toBeGreaterThan(reach(0.3) + 2);
});

const run = (seed: number) => {
  const simulation = play([BLANKET, SOCK], {}, {}, seed);
  drag(simulation, 0, -8, 1.6);
  wait(simulation, 2);
  return at(simulation, 1).position;
};

test('it repeats exactly with the same seed, and differs with another', () => {
  expect(run(5)).toEqual(run(5));
  expect(run(5)).not.toEqual(run(6));
});

test('a Magnet leaves alone what is hidden, and Sorting brings furniture back without what it hid', () => {
  const pulled = play([BED, { ...SOCK, x: 1.5, z: -6.2 }], {}, { powerUps: [{ type: 'magnet', x: 0, z: -2, size: 1, seconds: 8 }] });
  drag(pulled, 0, -3, 1);
  wait(pulled, 2);
  expect(pulled.state.effects).toHaveLength(1);
  expect(at(pulled, 1)).toMatchObject({ isHidden: true, position: [1.5, expect.any(Number), -6.2] });

  const sorted = play([BLANKET, SOCK, { ...SOCK, x: 15, z: 15 }], {}, { targets: ['sock', 'blanket'], specialRules: [{ type: 'sorting', penalty: 1 }] });
  drag(sorted, 0, -8, 1.6);
  wait(sorted, 4);
  expect(sorted.state.mistakes).toBe(1);
  expect(at(sorted, 0)).toMatchObject({ phase: 'standing', isHidden: false });
  expect(at(sorted, 1).isHidden).toBe(false);
  expect(sorted.state.hiding).toEqual([]);
});

const hides = (item: Partial<ObjectSpec>, cover: Partial<ObjectSpec> = {}) => findHidden([{ ...BED, ...cover }, { ...SOCK, ...item }], [HIDE]).size === 1;

describe('what counts as hidden', () => {
  test.each<[string, boolean, Partial<ObjectSpec>, Partial<ObjectSpec>?]>([
    ['in the middle', true, {}],
    ['right at the edge', true, { x: 1.75 }],
    ['across the edge', false, { x: 1.9 }],
    ['beside it', false, { x: 3 }],
    ['on top of it', false, { raised: 1.6 }],
    ['at a corner of a bed that is turned', false, { x: 1.7, z: -5.8 }, { turn: 45 }],
    ['at the end of a bed that is turned', true, { x: 2.2, z: -8 }, { turn: 90 }],
    ['long, along the bed', true, { size: [4.6, 0.3, 0.3], turn: 90 }],
    ['long, across the bed', false, { size: [4.6, 0.3, 0.3] }],
    ['a ball at the edge', true, { shape: 'sphere', size: [1, 1, 1], x: 1.5 }],
    ['a ball across the edge', false, { shape: 'sphere', size: [1, 1, 1], x: 1.6 }],
    ['turned at random near the edge', false, { x: 1.75, turn: 'random' }],
    ['inside a round one', true, { x: 1.6 }, { shape: 'cylinder', size: [4, 1, 4] }],
    ['at the corner of a round one', false, { x: 1.6, z: -6.4 }, { shape: 'cylinder', size: [4, 1, 4] }],
  ])('%s: %s', (_, expected, item, cover) => {
    expect(hides(item, cover)).toBe(expected);
  });

  test('nothing is without the Mechanic, or under another kind', () => {
    expect(findHidden([BED, SOCK]).size).toBe(0);
    expect(findHidden([BED, SOCK], [{ ...HIDE, under: ['blanket'] }]).size).toBe(0);
  });
});

describe('the checks of a Level', () => {
  test('mass under furniture only counts from the Tier at which the furniture fits', () => {
    const level = openLevel([BED, { ...SOCK, size: [1, 1, 1] }], { mechanics: [HIDE], tierMass: [0.9] });

    expect(findMassProblems(level)).toMatchObject([{ path: ['tierMass', 0] }]);
    expect(findMassProblems({ ...level, mechanics: [] })).toEqual([]);
  });

  test('a Target under furniture that never fits is refused, with and without walls', () => {
    const level = openLevel([BED, SOCK], { mechanics: [HIDE], targets: ['sock'] });
    const wall = { type: 'wall', x: 10, z: 10, length: 4, turn: 0, look: 'stone' } as const;

    expect(findMassProblems(level)).toMatchObject([{ path: ['targets', 0], message: expect.stringContaining('what it hides under') }]);
    expect(findRouteProblems({ ...level, obstacles: [wall] })).toMatchObject([{ path: ['targets', 0] }]);
    expect(findRouteProblems({ ...level, obstacles: [wall], mechanics: [] })).toEqual([]);
  });
});

/** A Level file with Targets that are all hidden, as a designer would write it. */
function levelFile(change: (level: LevelFile) => void = () => {}): unknown {
  const spots = [[-7, -6], [0, -7], [7, -6], [-7, 6], [7, 6]] as const;
  const placements = [
    ...spots.flatMap(([x, z], index) => [{ kind: 'blanket', x, z }, { kind: index % 2 === 0 ? 'sock' : 'ball', x, z }]),
    { kind: 'bed', x: 0, z: 7 }, { kind: 'sock', x: 1, z: 7 }, { kind: 'sock', x: -1, z: 6 },
    ...[-9, -5, 5, 9].flatMap((x) => [{ kind: 'crate', x, z: 0 }, { kind: 'crate', x, z: 10 }, { kind: 'crate', x, z: -10 }]),
  ];
  const level = {
    version: 1, world: 'test', seed: 11, timeLimit: 90, tierMass: [4, 4, 4],
    objects: {
      blanket: { shape: 'box', size: [1.6, 0.8, 1], material: 'soft' }, bed: { shape: 'box', size: [3, 1.6, 3.4], material: 'wood' },
      sock: { shape: 'box', size: [0.5, 0.3, 0.3], material: 'soft' }, ball: { shape: 'sphere', size: [0.6, 0.6, 0.6], material: 'soft' }, crate: { shape: 'box', size: [1, 1, 1], material: 'wood' },
    },
    targets: ['sock'], layout: { width: 26, depth: 28, placements }, mechanics: [{ type: 'hide', under: ['blanket', 'bed'] }],
  };
  change(level as unknown as LevelFile);
  return level;
}

describe('in a Level file', () => {
  test('the Bot clears a Level whose Targets are all hidden', () => {
    const level = loadLevel(parseLevel(levelFile()));
    expect(start(level).state.objects.filter(({ isHidden, spec }) => isHidden && spec.kind === 'sock')).toHaveLength(5);
    const { passed, runs } = proveLevel(physics, level, 11);

    expect(runs.map(({ result }) => result)).toEqual(Array.from({ length: 5 }, () => 'cleared'));
    expect(passed).toBe(true);
  });

  test('has settings that may be left out', () => {
    expect(parseLevel(levelFile()).mechanics).toEqual([HIDE]);
  });

  test.each<[string, RegExp, (level: any) => void]>([
    ['something that sticks out', /placements\[1\]: the "sock" sticks out from under the "blanket"/, ({ layout }) => (layout.placements[1].x += 0.7)],
    ['something taller than what hides it', /placements\[1\]: the "sock" is taller than the "blanket"/, ({ objects }) => (objects.sock.size = [0.5, 0.9, 0.3])],
    ['furniture that is turned at random', /placements\[1\]: the "sock" can't hide under a "blanket" that is turned at random/, ({ layout }) => (layout.placements[0].turn = 'random')],
    ['a kind that is not in the Level', /mechanics\[0\]\.under\[0\]: "sofa" is not one of this Level's objects/, ({ mechanics }) => (mechanics[0].under = ['sofa'])],
    ['the Mechanic twice', /mechanics\[0\]: "hide" is listed twice/, ({ mechanics }) => mechanics.push({ type: 'hide', under: ['bed'] })],
  ])('%s is refused', (_, problem, change) => {
    expect(() => parseLevel(levelFile(change))).toThrow(problem);
  });
});
