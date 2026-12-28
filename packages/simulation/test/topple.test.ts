import { describe, expect, test } from 'vitest';
import { loadLevel, parseLevel, proveLevel, type LevelFile, type LevelSpec, type MechanicSettings, type ObjectSpec, type Simulation } from '../src/index.ts';
import { halfExtent } from '../src/objects.ts';
import { belt, drag, openLevel, physics, start, swallowed, wait } from './play.ts';

type Topple = Extract<MechanicSettings, { type: 'topple' }>;

const TOPPLE: Topple = { type: 'topple', stability: 0.5, scatter: 2.5 };
const SHELF: ObjectSpec = { kind: 'shelf', shape: 'box', size: [1.5, 0.8, 0.8], x: 0, z: -8 };
const TIN: ObjectSpec = { kind: 'tin', shape: 'cylinder', size: [0.5, 0.6, 0.5], x: 0, z: -8 };

/** Shelves on top of each other, with tins on the highest. */
function tower(high: number, at: Partial<ObjectSpec> = {}, base: Partial<ObjectSpec> = {}): ObjectSpec[] {
  const shelves = Array.from({ length: high }, (_, level) => ({ ...SHELF, ...at, ...(level === 0 && base), raised: level * 0.8 }));
  const { x } = { ...SHELF, ...at };
  return [...shelves, ...[-0.45, 0, 0.45].map((along) => ({ ...TIN, ...at, x: x + along, raised: high * 0.8 }))];
}

const play = (objects: readonly ObjectSpec[], topple: Partial<Topple> = {}, level: Partial<LevelSpec> = {}, seed = 1) =>
  start(openLevel(objects, { mechanics: [{ ...TOPPLE, ...topple }], ...level }), seed);

const lowest = ({ position, rotation, spec }: Simulation['state']['objects'][number]) => position[1] - halfExtent(spec, rotation, 1);
const left = (simulation: Simulation) => simulation.state.objects.filter(({ phase }) => phase === 'standing');
/** How far the furthest object has moved from where it started. */
const furthestMove = (simulation: Simulation, before: readonly (readonly [number, number, number])[]) =>
  Math.max(...simulation.state.objects.map(({ position }, index) => Math.hypot(...position.map((value, axis) => value - before[index]![axis]!))));
const places = ({ state }: Simulation) => state.objects.map(({ position }) => position);

/** Where everything ends up after one topple. */
const run = (seed: number) => {
  const simulation = play(tower(3), {}, {}, seed);
  drag(simulation, 0.4, -7.5, 1.5);
  wait(simulation, 3);
  return places(simulation);
};

describe('a stack at rest', () => {
  test('stays perfectly still and asleep until something disturbs it', () => {
    const simulation = play(tower(4));
    const before = places(simulation);

    wait(simulation, 2);
    expect(simulation.awake).toBe(0);
    // Around it, near enough for the rim to pass close by.
    drag(simulation, 3.5, -4, 1);
    drag(simulation, 0, -8, 2);
    wait(simulation, 20);

    expect(furthestMove(simulation, before)).toBeLessThan(0.02);
  });

  test('is brought down by something that knocks its base away', () => {
    const ram: ObjectSpec = { kind: 'ram', shape: 'box', size: [1, 0.7, 2], x: 6, z: -8 };
    const simulation = start(openLevel([...tower(3), ram], { mechanics: [TOPPLE, belt([[7, -8], [-1, -8]], { width: 2, speed: 5 })] }));

    wait(simulation, 6);

    for (const object of left(simulation)) expect(lowest(object), object.spec.kind).toBeLessThan(0.15);
  });
});

describe('a stack that topples', () => {
  test('falls and scatters once its base is swallowed', () => {
    const simulation = play(tower(3), { scatter: 4 });

    drag(simulation, 0, -8, 1.5);
    wait(simulation, 0.3);
    drag(simulation, 0, 8, 1.5);
    wait(simulation, 3);

    expect(simulation.state.objects[0]!.phase).toBe('swallowed');
    const fallen = left(simulation).filter(({ spec }) => spec.kind !== 'far target');
    expect(fallen.length).toBeGreaterThan(1);
    for (const object of fallen) expect(lowest(object)).toBeLessThan(0.15);
    // Spread over more ground than the stack stood on.
    const apart = Math.max(...fallen.map(({ position: [x, , z] }) => Math.hypot(x, z + 8)));
    expect(apart).toBeGreaterThan(1.2);
  });

  test('comes down even if its base is too large to swallow, which then stays', () => {
    const base = { size: [4, 0.8, 4] as const };
    const simulation = play(tower(3, {}, base));

    drag(simulation, 0, -7, 2);
    wait(simulation, 4);

    expect(simulation.state.objects[0]!.phase).toBe('standing');
    for (const object of left(simulation)) expect(lowest(object), object.spec.kind).toBeLessThan(0.15);
  });

  test('leaves its neighbours standing, if nothing hits them', () => {
    const simulation = play([...tower(3), ...tower(3, { x: 12 })]);
    wait(simulation, 1);
    const before = places(simulation);

    drag(simulation, 0, -8, 1.5);
    wait(simulation, 4);

    places(simulation).slice(6, 12).forEach((position, index) => expect(position).toEqual(before[index + 6]));
  });

  test('takes down only what stood on the part that has gone', () => {
    // Two bases side by side, with one crate across both and one on each outer end.
    const base = { ...SHELF, size: [2, 0.8, 0.8] as const };
    const simulation = play([{ ...base, x: -5 }, { ...base, x: -2.9 }, { ...TIN, x: -5.6, raised: 0.8 }, { ...TIN, x: -2.2, raised: 0.8 }]);

    drag(simulation, -6.2, -7.6, 2);
    wait(simulation, 3);

    expect(simulation.state.objects[2]!.position[1]).toBeLessThan(0.5);
    expect(simulation.state.objects[3]!.position[1]).toBeCloseTo(1.1, 2);
  });

  test('repeats exactly with the same seed, and differs with another', () => {
    expect(run(5)).toEqual(run(5));
    expect(run(5)).not.toEqual(run(6));
  });
});

/** How far the rim has got under the base when the top tin comes down. */
const reached = (stability: number) => {
  const wide = { size: [4, 0.8, 4] as const };
  const simulation = play(tower(2, {}, wide), { stability });
  const { position } = simulation.state.objects[3]!;
  for (let step = 0; step < 600; step += 1) {
    simulation.step({ x: 0, z: -0.02 });
    if (Math.hypot(...simulation.state.objects[3]!.position.map((value, axis) => value - position[axis]!)) > 0.15) break;
  }
  return -simulation.state.hole.z + 1 - 6;
};

/** How far fallen objects lie from their stack, added up over some seeds. */
const spread = (scatter: number) => {
  let total = 0;
  for (let seed = 1; seed <= 6; seed += 1) {
    const simulation = play(tower(3, {}, { size: [3, 0.8, 3] }), { scatter }, {}, seed);
    drag(simulation, 0, -7, 2);
    drag(simulation, 0, 7, 1);
    wait(simulation, 3);
    for (const { position: [x, , z] } of simulation.state.objects.slice(1, 6)) total += Math.hypot(x, z + 8);
    simulation.free();
  }
  return total;
};

describe('settings', () => {
  test('a more stable stack lets the hole get further under it', () => {
    const [shaky, usual, firm] = [reached(0), reached(0.5), reached(1)];
    expect(shaky).toBeLessThan(0.7);
    expect(usual).toBeGreaterThan(0.9);
    expect(usual).toBeLessThan(1.4);
    expect(firm).toBeGreaterThan(1.9);
  });

  test('objects scatter further when they are faster', () => {
    expect(spread(5)).toBeGreaterThan(spread(1) * 1.2);
  });
});

const wall = (x: number, z: number, turn: number) => ({ type: 'wall', x, z, length: 6, turn, look: 'stone' }) as const;

describe('where fallen objects come to rest', () => {
  test('on the ground and within reach, never on top of something or in a corner', () => {
    // Beside a tall block that is too large to swallow, a wall corner and the corner of the Level.
    const block: ObjectSpec = { kind: 'block', shape: 'box', size: [5, 0.7, 5], x: 4.2, z: -8 };
    const obstacles = [wall(-9, -11, 0), wall(-12, -8, 90)];
    for (let seed = 1; seed <= 8; seed += 1) {
      const simulation = play([...tower(4), block, ...tower(4, { x: -9.8, z: -8.8 }), ...tower(4, { x: 17, z: -18 })], { scatter: 5 }, { obstacles, tierMass: [500] }, seed);
      drag(simulation, 0, -7.4, 1.2);
      wait(simulation, 1);
      drag(simulation, -9, -0.6, 2);
      wait(simulation, 1);
      drag(simulation, 9, 4, 2);
      drag(simulation, 16.5, -13, 3);
      wait(simulation, 6);

      expect(swallowed(simulation)).toBeGreaterThan(0);
      for (const object of left(simulation)) {
        const { spec: { kind }, position: [x, , z] } = object;
        const where = `seed ${seed}: ${kind} at ${x.toFixed(1)}, ${z.toFixed(1)}`;
        if (kind === 'block') continue;
        expect(lowest(object), where).toBeLessThan(0.15);
        // Clear of both walls, unless it never left the ground: a base can't fall anywhere.
        if (kind === 'tin' && x > -12 && x < -6 && z > -11 && z < -5) expect(Math.min(x + 12, z + 11), where).toBeGreaterThan(0.3);
        expect(Math.max(Math.abs(x), Math.abs(z)), where).toBeLessThan(20);
      }
      simulation.free();
    }
  });
});

/** Thirty stacks of nine objects, all close enough to knock each other over. */
const crowded = () => Array.from({ length: 30 }, (_, index) => tower(6, { x: ((index % 6) - 2.5) * 5, z: -6 - Math.floor(index / 6) * 3.6 })).flat();

test('a full topple never has more than 300 objects awake, and settles', () => {
  const simulation = play(crowded(), { stability: 0 }, { tierMass: [3, 3, 3, 3], width: 50, depth: 50 });
  expect(simulation.state.objects.length).toBeGreaterThan(270);

  let most = 0;
  const count = () => (most = Math.max(most, simulation.awake));
  drag(simulation, -13, -7, 1.5, count);
  for (const x of [13, -13, 13, -13, 13]) {
    drag(simulation, x - simulation.state.hole.x, 0, 2, count);
    drag(simulation, 0, -3.6, 0.5, count);
  }
  wait(simulation, 12, count);

  expect(most).toBeGreaterThan(100);
  expect(most).toBeLessThanOrEqual(300);
  expect(simulation.awake).toBeLessThan(20);
});

/** A Level file with some stacks, as a designer would write it. */
function levelFile(change: (level: LevelFile) => void = () => {}): unknown {
  const kinds = { shelf: { shape: 'box', size: [1.5, 0.8, 0.8], material: 'wood' }, tin: { shape: 'cylinder', size: [0.5, 0.6, 0.5], material: 'metal' } };
  const stacks = [[-7, -6], [0, -7], [7, -6], [-7, 6], [7, 6]].flatMap(([x, z]) => tower(3, { x: x!, z: z! }));
  const placements = stacks.map(({ kind, x, z, raised }) => ({ kind, x, z, raised }));
  const level = {
    version: 1, world: 'test', seed: 11, timeLimit: 90, tierMass: [4], objects: kinds, targets: ['tin', 'shelf'],
    layout: { width: 26, depth: 24, placements }, mechanics: [{ type: 'topple' }],
  };
  change(level as unknown as LevelFile);
  return level;
}

describe('in a Level file', () => {
  test('the Bot clears a Level that uses it', () => {
    const { passed, runs } = proveLevel(physics, loadLevel(parseLevel(levelFile())), 11);

    expect(runs.map(({ result }) => result)).toEqual(Array.from({ length: 5 }, () => 'cleared'));
    expect(passed).toBe(true);
  });

  test('has settings that may be left out', () => {
    expect(parseLevel(levelFile()).mechanics).toEqual([TOPPLE]);
  });

  test.each<[string, RegExp, (level: any) => void]>([
    ['something raised above nothing', /placements\[1\]\.raised: nothing holds up the "shelf"/, ({ layout }) => (layout.placements[1].raised = 1)],
    ['something beside the stack', /placements\[5\]\.raised: nothing holds up the "tin"/, ({ layout }) => (layout.placements[5].x += 3)],
    ['a base that is turned at random', /nothing holds up/, ({ layout }) => (layout.placements[0].turn = 'random')],
    ['the Mechanic twice', /mechanics\[0\]: "topple" is listed twice/, ({ mechanics }) => mechanics.push({ type: 'topple' })],
    ['more objects than may be awake', /placements: has 330 objects, .* at most 300/, ({ layout }) => layout.placements.push(...Array.from({ length: 300 }, () => ({ kind: 'tin', x: 3, z: 3 })))],
  ])('%s is refused', (_, problem, change) => {
    expect(() => parseLevel(levelFile(change))).toThrow(problem);
  });
});
