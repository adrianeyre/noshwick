import { describe, expect, test } from 'vitest';
import { findRouteProblems, parseLevel, runBot, type LevelSpec, type ObjectSpec, type Obstacle } from '../src/index.ts';
import { SLOWEST } from '../src/obstacles.ts';
import { Load } from '../src/special-rules.ts';
import { topSpeed } from '../src/simulation.ts';
import { CUBE, belt, drag, openLevel, physics, start, swallowed, wait } from './play.ts';

const bomb = (x: number, z: number, scale = 0.6, seconds = 3): Obstacle => ({ type: 'bomb', x, z, scale, seconds, size: 1 });

describe('bombs', () => {
  test('a swallowed bomb Shrinks the hole for its time, and then the hole returns to its Tier', () => {
    const simulation = start(openLevel([CUBE], { tierMass: [1], obstacles: [bomb(0, -10, 0.5, 2)] }));
    drag(simulation, 0, -5, 1.5);
    wait(simulation, 1.5);
    expect(simulation.state).toMatchObject({ tier: 2, shrinkLeft: 0 });
    const { meter, score } = simulation.state;

    drag(simulation, 0, -5, 1);
    wait(simulation, 1.5);
    expect(simulation.state.shrinkLeft).toBeGreaterThan(0);
    expect(simulation.state.hole.radius).toBeCloseTo(1.35 * 0.5, 2);
    wait(simulation, 3);

    expect(simulation.state.hole.radius).toBe(1.35);
    expect(simulation.state).toMatchObject({ tier: 2, meter, score });
  });

  test('two bombs together Shrink the hole once, for the longer time and to the narrower width', () => {
    const simulation = start(openLevel([], { obstacles: [{ ...bomb(-0.4, -5, 0.6, 4), size: 0.6 }, { ...bomb(0.4, -5, 0.8, 1), size: 0.6 }] as Obstacle[] }));
    drag(simulation, 0, -5, 1);
    wait(simulation, 1);

    expect(swallowed(simulation)).toBe(2);
    expect(simulation.state.hole.radius).toBeCloseTo(0.6, 2);
    expect(simulation.state.shrinkLeft).toBeGreaterThan(2);
    wait(simulation, 4.5);
    expect(simulation.state.hole.radius).toBe(1);
  });

  test('a bomb is never a Target, even beside an object of the same name', () => {
    const named: ObjectSpec = { ...CUBE, kind: 'bomb', z: 8 };
    const simulation = start(openLevel([], { objects: [named], targets: ['bomb'], obstacles: [bomb(0, -5)] }));
    expect(simulation.state.targets).toEqual([{ kind: 'bomb', total: 1, remaining: 1 }]);

    drag(simulation, 0, -5, 1);
    wait(simulation, 1);

    expect(swallowed(simulation)).toBe(1);
    expect(simulation.state.targets).toEqual([{ kind: 'bomb', total: 1, remaining: 1 }]);
  });

  test('the Bot goes around bombs', () => {
    const row = [-6, -4, -2, 2, 4, 6].map((x) => bomb(x, -5, 0.3, 10));
    const level = openLevel([], { objects: [{ ...CUBE, z: -9 }], targets: ['crate'], obstacles: row, timeLimit: 40 });
    for (const seed of [1, 2, 3, 4]) expect(runBot(physics, level, seed)).toMatchObject({ result: 'cleared', stars: 3 });
  });
});

const KEY: ObjectSpec = { kind: 'key', shape: 'box', size: [0.6, 1.1, 0.3], x: 5, z: 0 };
const gate = (z: number, key = 'key', length = 40): Obstacle => ({ type: 'gate', x: 0, z, length, turn: 0, key });

describe('keys and gates', () => {
  test('swallowing a key opens every gate that it matches, which then stay open, and no other', () => {
    const other: ObjectSpec = { ...KEY, kind: 'other key', x: -5 };
    const level = openLevel([KEY, other], { obstacles: [gate(-5), gate(-10), gate(5, 'other key')] });
    const simulation = start(level);
    const areOpen = () => simulation.state.gates.map(({ isOpen }) => isOpen);

    drag(simulation, 0, -10, 2);
    expect(simulation.state.hole.z).toBeCloseTo(-3.8, 2);
    expect(areOpen()).toEqual([false, false, false]);

    drag(simulation, 0, 3.8, 1);
    drag(simulation, 5, 0, 1.5);
    wait(simulation, 1);
    expect(areOpen()).toEqual([true, true, false]);

    drag(simulation, 0, -14, 3);
    wait(simulation, 1);
    expect(simulation.state.hole.z).toBeCloseTo(-14, 0);
    drag(simulation, 0, 30, 5);
    wait(simulation, 1);
    expect(areOpen()).toEqual([true, true, false]);
    expect(simulation.state.hole.z).toBeCloseTo(3.8, 2);
  });

  test('a gate holds objects back until it opens', () => {
    const box: ObjectSpec = { ...CUBE, z: -12 };
    const simulation = start(openLevel([box, KEY], { obstacles: [gate(-5)], mechanics: [belt([[0, -16], [0, 0]], { speed: 2 })] }));
    wait(simulation, 6);
    expect(simulation.state.objects[0]!.position[2]).toBeLessThan(-5.5);

    drag(simulation, 5, 0, 1.5);
    wait(simulation, 4);
    expect(simulation.state.objects[0]!.position[2]).toBeGreaterThan(-4);
  });

  test('a key that is pushed stays within the Level, where the hole can reach it', () => {
    const simulation = start(openLevel([KEY], { obstacles: [gate(-5)], mechanics: [belt([[-3, 0], [27, 0]], { speed: 5 })] }));
    wait(simulation, 10);
    const [x, y] = simulation.state.objects[0]!.position;
    expect(x).toBeLessThan(20);
    expect(y).toBeGreaterThan(0);

    drag(simulation, 19, 0, 4);
    wait(simulation, 1);
    expect(simulation.state.gates[0]!.isOpen).toBe(true);
  });

  test('a key that is behind its own gate is a problem', () => {
    const level = openLevel([{ ...KEY, z: -10 }], { obstacles: [gate(-5)] });

    expect(findRouteProblems(level)).toEqual([{ path: ['obstacles', 0, 'key'], message: expect.stringMatching(/^no "key" can be swallowed while this gate is shut/) }]);
    expect(findRouteProblems(openLevel([KEY], { obstacles: [gate(-5)] }))).toEqual([]);
  });

  test('so are two keys that are each behind the other gate, and a key that is too large until its gate opens', () => {
    const far: ObjectSpec = { ...KEY, kind: 'far key', z: -10 };
    const crossed = openLevel([far, { ...KEY, z: 10 }], { obstacles: [gate(-5), gate(5, 'far key')] });
    expect(findRouteProblems(crossed).map(({ path }) => path)).toEqual([['obstacles', 0, 'key'], ['obstacles', 1, 'key']]);

    const huge: ObjectSpec = { ...KEY, size: [1.7, 1.7, 1.7], x: 6 };
    const food: ObjectSpec = { ...CUBE, z: -10 };
    expect(findRouteProblems(openLevel([huge, food], { obstacles: [gate(-5)], tierMass: [1] }))).toHaveLength(1);
    expect(findRouteProblems(openLevel([huge, { ...food, z: 10 }], { obstacles: [gate(-5)], tierMass: [1] }))).toEqual([]);
  });

  test('gates that open one after another are fine, and the Bot opens them', () => {
    const level: LevelSpec = openLevel([], {
      objects: [KEY, { ...KEY, kind: 'second key', x: -4, z: -8 }, { ...CUBE, z: -15 }],
      targets: ['crate'],
      obstacles: [gate(-5), gate(-11, 'second key')],
      timeLimit: 40,
    });

    expect(findRouteProblems(level)).toEqual([]);
    for (const seed of [1, 2, 3]) expect(runBot(physics, level, seed)).toMatchObject({ result: 'cleared', counts: true });
  });
});

const ANVIL: ObjectSpec = { kind: 'anvil', shape: 'box', size: [0.8, 0.6, 0.8], x: 0, z: -4 };
const HEAVY: Extract<Obstacle, { type: 'heavy' }> = { type: 'heavy', kind: 'anvil', speed: 0.5, seconds: 3 };

describe('heavy items', () => {
  test('one slows the hole for its time, and then the hole is as fast as before', () => {
    const simulation = start(openLevel([ANVIL], { obstacles: [HEAVY] }));
    expect(simulation.state).toMatchObject({ topSpeed: topSpeed(1), load: { count: 0, limit: null, speed: 1, left: 0 } });
    drag(simulation, 0, -4, 1);
    wait(simulation, 0.7);
    expect(simulation.state).toMatchObject({ topSpeed: topSpeed(1) / 2, load: { count: 1, speed: 0.5 } });

    // Dragged as fast as it would go without the item.
    const from = simulation.state.hole.x;
    drag(simulation, 7, 0, 1);
    expect(simulation.state.hole.x - from).toBeGreaterThan(3);
    expect(simulation.state.hole.x - from).toBeLessThanOrEqual(3.5);

    wait(simulation, 3);
    expect(simulation.state).toMatchObject({ topSpeed: topSpeed(1), load: { count: 0, speed: 1, left: 0 } });
  });

  test('a slow hole still turns back when it is asked to', () => {
    const simulation = start(openLevel([ANVIL], { obstacles: [{ ...HEAVY, speed: 0.25, seconds: 30 }] }));
    drag(simulation, 0, -4, 1);
    wait(simulation, 1);
    drag(simulation, 15, 0, 1);
    const { x } = simulation.state.hole;
    drag(simulation, -3, 0, 0.5);
    wait(simulation, 1);

    expect(simulation.state.hole.x).toBeLessThan(x);
  });

  test('without the Weight rule, more of them only keep it slow for longer', () => {
    const load = new Load([HEAVY], null);
    load.countSwallowed('anvil');
    for (let tick = 0; tick < 120; tick += 1) load.tick();
    for (let index = 0; index < 5; index += 1) load.countSwallowed('anvil');

    expect(load.state).toEqual({ count: 6, limit: null, speed: 0.5, left: 3 });
  });
});

describe('the Weight rule', () => {
  test('each heavy item over the limit slows the hole further, down to the slowest, and it recovers', () => {
    const load = new Load([HEAVY], 2);
    const speeds = Array.from({ length: 12 }, () => {
      load.countSwallowed('anvil');
      return load.state.speed;
    });

    expect(speeds.slice(0, 3)).toEqual([0.5, 0.5, 0.375]);
    expect(speeds).toEqual(speeds.toSorted((a, b) => b - a));
    expect(speeds.at(-1)).toBe(SLOWEST);

    for (let tick = 0; tick < 180; tick += 1) load.tick();
    expect(load.state).toEqual({ count: 0, limit: 2, speed: 1, left: 0 });
  });

  test('items that are swallowed far enough apart never add up', () => {
    const load = new Load([HEAVY], 1);
    for (let index = 0; index < 5; index += 1) {
      load.countSwallowed('anvil');
      expect(load.state).toMatchObject({ count: 1, speed: 0.5 });
      for (let tick = 0; tick < 180; tick += 1) load.tick();
    }
  });

  test('the hole never stops, even with everything heavy that there is', () => {
    const pile = Array.from({ length: 9 }, (_, index) => ({ ...ANVIL, x: (index % 3) * 0.85 - 0.85, z: -4 - Math.floor(index / 3) * 0.85 }));
    const simulation = start(openLevel(pile, { obstacles: [{ ...HEAVY, speed: 0.3, seconds: 10 }], specialRules: [{ type: 'weight', limit: 1 }] }));
    drag(simulation, 0, -5.5, 3);
    wait(simulation, 1.5);
    expect(simulation.state.load).toMatchObject({ limit: 1, speed: SLOWEST });
    expect(simulation.state.load.count).toBeGreaterThan(3);

    const from = simulation.state.hole.x;
    drag(simulation, 5, 0, 1);
    expect(simulation.state.hole.x - from).toBeGreaterThan(1.5);
  });

  test('the Bot clears a Level full of heavy items', () => {
    const items = [-6, -3, 3, 6].flatMap((x) => [-6, 6].map((z) => ({ ...ANVIL, x, z })));
    const level = openLevel([], { objects: items, targets: ['anvil'], obstacles: [HEAVY], specialRules: [{ type: 'weight', limit: 1 }], timeLimit: 60 });

    for (const seed of [1, 2, 3]) expect(runBot(physics, level, seed)).toMatchObject({ result: 'cleared', counts: true });
  });
});

const file = (obstacles: object[], powerUps: object[] = []) => ({
  version: 1,
  world: 'farmyard',
  seed: 1,
  timeLimit: 60,
  tierMass: [],
  objects: { crate: { shape: 'box', size: [1, 1, 1], material: 'wood' } },
  targets: ['crate'],
  layout: { width: 20, depth: 20, placements: [{ kind: 'crate', x: 4, z: 4 }] },
  obstacles,
  powerUps,
});

describe('a Level file', () => {
  const WALL = { type: 'wall', x: 0, z: 4, length: 12 };

  test.each<[string, object[], object[], RegExp]>([
    ['an object in a wall', [WALL], [], /^layout\.placements\[0\]: the "crate" overlaps the wall at obstacles\[0\]/],
    ['a bomb in a wall', [{ ...WALL, z: -4 }, { type: 'bomb', x: 0, z: -4.5, scale: 0.5, seconds: 2 }], [], /^obstacles\[1\]: overlaps the wall/],
    ['a bomb out of reach', [{ type: 'bomb', x: 9.5, z: 0, scale: 0.5, seconds: 2 }], [], /^obstacles\[0\]\.x: must be from -9\.21 to 9\.21/],
    ['a Power-up in a gate', [{ type: 'gate', x: 0, z: -4, length: 4, key: 'crate' }], [{ type: 'radar', x: 0, z: -4 }], /^powerUps\[0\]: overlaps the gate/],
    ['a heavy item that would stop the hole', [{ type: 'heavy', kind: 'crate', speed: 0.1, seconds: 2 }], [], /^obstacles\[0\]\.speed: .*0\.25/],
    ['a kind that is heavy twice', [1, 2].map((seconds) => ({ type: 'heavy', kind: 'crate', speed: 0.5, seconds })), [], /^obstacles\[1\]\.kind: "crate" is already heavy/],
  ])('with %s is rejected', (_, obstacles, powerUps, message) => {
    expect(() => parseLevel(file(obstacles, powerUps))).toThrow(message);
  });

  test('has no more kinds of key than there are symbols', () => {
    const kinds = Array.from({ length: 7 }, (_, index) => `key ${index}`);
    const base = file(kinds.map((key, index) => ({ type: 'gate', x: 0, z: index - 9, length: 2, key })));
    const level = {
      ...base,
      objects: Object.fromEntries(['crate', ...kinds].map((kind) => [kind, base.objects.crate])),
      layout: { ...base.layout, placements: ['crate', ...kinds].map((kind, index) => ({ kind, x: index - 4, z: 5 })) },
    };

    expect(() => parseLevel(level)).toThrow(/^obstacles\[6\]\.key: is one kind of key too many, because there are symbols for only 6$/);
  });
});
