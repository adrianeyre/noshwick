import { describe, expect, test } from 'vitest';
import { findRouteProblems, runBot, type LevelSpec, type ObjectSpec, type Obstacle } from '../src/index.ts';
import { tierRadius } from '../src/growth.ts';
import { nearestTo, overlapsSolid } from '../src/solid.ts';
import { toSolid } from '../src/obstacles.ts';
import { CUBE, CUBE_MASS, belt, drag, openLevel, physics, start, swallowed, wait } from './play.ts';

type Wall = Extract<Obstacle, { type: 'wall' }>;
const wall = (x: number, z: number, length: number, turn = 0): Wall => ({ type: 'wall', x, z, length, turn, look: 'stone' });
const THICKNESS = 0.4;

/** Metres between the rim and the nearest wall, below 0 if they overlap. */
function gapOf({ state: { hole, solids } }: ReturnType<typeof start>): number {
  return Math.min(...solids.map((solid) => nearestTo(solid, hole).away)) - hole.radius;
}

/** Four walls around a square, with a gap in the middle of the north one. */
function room(x: number, z: number, side: number, gap: number): Wall[] {
  const part = (side - gap) / 2;
  return [
    wall(x, z + side / 2, side + THICKNESS),
    wall(x - side / 2, z, side + THICKNESS, 90),
    wall(x + side / 2, z, side + THICKNESS, 90),
    wall(x - (gap + part) / 2, z - side / 2, part),
    wall(x + (gap + part) / 2, z - side / 2, part),
  ];
}

describe('sliding', () => {
  test('the hole stops at a wall, however hard it is dragged', () => {
    const simulation = start(openLevel([], { obstacles: [wall(0, -5, 12)] }));

    drag(simulation, 0, -15, 1, () => expect(gapOf(simulation)).toBeGreaterThan(-0.001));
    wait(simulation, 1);

    expect(simulation.state.hole.x).toBe(0);
    expect(simulation.state.hole.z).toBeCloseTo(-5 + THICKNESS / 2 + 1, 3);
  });

  test('dragged at a slant it slides along, always at the same pace, and carries on past the end', () => {
    const simulation = start(openLevel([], { obstacles: [wall(0, -3, 12)] }));
    drag(simulation, 3, -3, 1);
    const paces: number[] = [];
    drag(simulation, 2, -2, 0.5, () => {
      const { hole, previousHole } = simulation.state;
      paces.push(hole.x - previousHole.x);
      expect(hole.z).toBeCloseTo(-1.8, 2);
    });

    expect(Math.min(...paces)).toBeGreaterThan(0.03);
    expect(Math.max(...paces) - Math.min(...paces)).toBeLessThan(0.04);

    drag(simulation, 6, -6, 2);
    wait(simulation, 1);
    expect(simulation.state.hole.z).toBeLessThan(-5);
  });

  test.each([15, 45, 100, -70])('a wall turned by %d degrees guides the hole along itself', (turn) => {
    const simulation = start(openLevel([], { obstacles: [wall(0, -3, 20, turn)] }));
    const [solid] = simulation.state.solids;

    drag(simulation, 0, -9, 2, () => expect(gapOf(simulation)).toBeGreaterThan(-0.001));

    const { hole } = simulation.state;
    // It has never crossed to the other side.
    const side = (x: number, z: number) => Math.sign(x * solid!.sin + (z + 3) * solid!.cos);
    expect(side(hole.x, hole.z)).toBe(side(0, 0));
  });

  test('dragging away from a wall works at once, after dragging far into it', () => {
    const simulation = start(openLevel([], { obstacles: [wall(0, -3, 12)] }));
    drag(simulation, 0, -30, 2);
    drag(simulation, 0, 1, 0.5);
    wait(simulation, 0.5);

    expect(simulation.state.hole.z).toBeCloseTo(-0.8, 1);
  });

  test('objects cannot pass a wall either, and a fence stops them just the same', () => {
    const simulation = start(openLevel([CUBE], { obstacles: [{ ...wall(4, -5, 6, 90), look: 'fence' }], mechanics: [belt([[-10, -5], [10, -5]], { speed: 3 })] }));

    wait(simulation, 6);

    expect(simulation.state.objects[0]!.position[0]).toBeCloseTo(4 - THICKNESS / 2 - 0.55, 1);
  });
});

/** A wall across the whole Level with a gap in the middle. */
const across = (gap: number): Obstacle[] => [-1, 1].map((side) => wall(side * (gap / 2 + 10), -8, 20));

describe('gaps', () => {

  test.each([
    { gap: 2.1, passes: true },
    { gap: 1.9, passes: false },
  ])('a hole 2 m wide and a gap of $gap m: passes is $passes', ({ gap, passes }) => {
    const simulation = start(openLevel([], { obstacles: across(gap) }));

    drag(simulation, 0, -14, 4, () => expect(gapOf(simulation)).toBeGreaterThan(-0.001));
    wait(simulation, 1);

    if (passes) expect(simulation.state.hole.z).toBeCloseTo(-14, 1);
    else expect(simulation.state.hole.z).toBeGreaterThan(-8);
  });

  test('once the hole has grown, a gap that it could pass before is too narrow', () => {
    const level = openLevel([{ ...CUBE, z: 6 }], { obstacles: across(2.4), tierMass: [1] });
    const small = start(level);
    drag(small, 0, -14, 4);
    wait(small, 1);
    expect(small.state.hole.z).toBeCloseTo(-14, 1);

    const grown = start(level);
    drag(grown, 0, 6, 2);
    wait(grown, 1.5);
    expect(grown.state.hole.radius).toBe(tierRadius(2));
    drag(grown, 0, -20, 5, () => expect(gapOf(grown)).toBeGreaterThan(-0.001));
    wait(grown, 1);
    expect(grown.state.hole.z).toBeGreaterThan(-8);
    expect(grown.state.hole.radius).toBe(tierRadius(2));
  });
});

describe('growing beside walls', () => {
  test('the hole is pushed away from a wall as it widens', () => {
    const simulation = start(openLevel([{ ...CUBE, x: 0, z: -4 }], { obstacles: [wall(0, -5.2, 12)], tierMass: [1] }));

    drag(simulation, 0, -4, 1.5);
    wait(simulation, 2, () => expect(gapOf(simulation)).toBeGreaterThan(-0.001));

    expect(simulation.state.tier).toBe(2);
    expect(simulation.state.hole.radius).toBe(tierRadius(2));
    expect(simulation.state.hole.z).toBeCloseTo(-5.2 + THICKNESS / 2 + tierRadius(2), 2);
  });

  test('in a passage that is too narrow it waits, and widens once it has left', () => {
    const passage = [wall(-1.4, -6, 8, 90), wall(1.4, -6, 8, 90)];
    const simulation = start(openLevel([{ ...CUBE, z: -6 }], { obstacles: passage, tierMass: [1] }));

    drag(simulation, 0, -6, 2);
    wait(simulation, 1);
    expect(simulation.state.tier).toBe(2);
    expect(simulation.state.hole.radius).toBeLessThan(1.21);

    drag(simulation, 0, 8, 3);
    wait(simulation, 1);
    expect(simulation.state.hole.radius).toBe(tierRadius(2));
    expect(simulation.state.hole.z).toBeCloseTo(2, 0);
  });

  test('it never grows where it would be shut in, so it can always leave the way it came', () => {
    const level = openLevel([{ ...CUBE, z: 0 }, { ...CUBE, z: 9 }], { objects: [{ ...CUBE, x: 1.5, z: 9 }, { ...CUBE, x: 15, z: 15 }], targets: ['crate'], obstacles: room(0, 9, 7, 2.5), tierMass: [1] });
    const simulation = start(level);
    drag(simulation, 0, 9, 3);
    drag(simulation, 1.5, 0, 1);
    wait(simulation, 2);
    // Its Tier counts at once, but there is a door 2.5 m wide between it and the rest of the Level.
    expect(simulation.state.tier).toBe(2);
    expect(simulation.state.hole.radius).toBe(1);

    drag(simulation, -1.5, 0, 1);
    drag(simulation, 0, -9, 3);
    wait(simulation, 1);
    expect(simulation.state.hole.z).toBeCloseTo(0, 0);
    expect(simulation.state.hole.radius).toBe(tierRadius(2));
    expect(findRouteProblems(level)).toEqual([
      { path: ['tierMass', 0], spot: { x: expect.closeTo(0, 0), z: expect.closeTo(9, 0) }, message: expect.stringMatching(/^the hole could be trapped near 0\.0, 9\.0: at Tier 2, every way out/) },
    ]);
  });

  test('nor does it recover from a Shrink in there', () => {
    const bomb: Obstacle = { type: 'bomb', x: 0, z: -4, scale: 0.6, seconds: 3, size: 1 };
    const level = openLevel([], { obstacles: [...room(0, 9, 7, 1.6), bomb] });
    const simulation = start(level);
    drag(simulation, 0, -4, 1);
    wait(simulation, 0.7);
    expect(simulation.state.shrinkLeft).toBeGreaterThan(2);
    drag(simulation, 0, 13, 2.6);
    wait(simulation, 3);
    expect(simulation.state.shrinkLeft).toBe(0);
    expect(simulation.state.hole).toMatchObject({ z: expect.closeTo(9, 0), radius: expect.closeTo(0.6, 1) });

    drag(simulation, 0, -9, 3);
    wait(simulation, 1);
    expect(simulation.state.hole).toMatchObject({ z: expect.closeTo(0, 0), radius: 1 });
    expect(findRouteProblems(level)[0]!.message).toMatch(/trapped near 0\.0, 9\.0: at Tier 1/);
  });
});

describe('the Level checks', () => {
  test('a Level without walls, gates or Sorting has nothing to check', () => {
    expect(findRouteProblems(openLevel([CUBE]))).toEqual([]);
  });

  test('a room with a door that is always wide enough is fine', () => {
    const level = openLevel([{ ...CUBE, z: 9 }], { obstacles: room(0, 9, 8, 3.3), tierMass: [1] });

    expect(findRouteProblems(level)).toEqual([]);
  });

  test('a wall where the hole starts is reported', () => {
    expect(findRouteProblems(openLevel([], { obstacles: [wall(0, 0.9, 4)] }))).toEqual([
      { path: ['obstacles', 0], message: expect.stringContaining('where the hole starts') },
    ]);
  });

  test('a Target behind walls and a Tier whose mass is there are reported', () => {
    const inside: ObjectSpec = { ...CUBE, kind: 'cow', z: 9 };
    const level = openLevel([], { objects: [inside], targets: ['cow'], obstacles: room(0, 9, 7, 1), tierMass: [CUBE_MASS] });

    expect(findRouteProblems(level)).toEqual([
      { path: ['tierMass', 0], message: expect.stringMatching(/^Tier 2 can't be reached/) },
      { path: ['targets', 0], message: expect.stringMatching(/^Target "cow" can't be swallowed/) },
    ]);
  });

  test('an object is in a wall whichever way both are turned', () => {
    const solid = toSolid(wall(0, 0, 6, 30));
    const plank: ObjectSpec = { kind: 'plank', shape: 'box', size: [4, 0.2, 0.4], x: 0, z: 2, turn: 0 };

    expect(overlapsSolid(solid, plank)).toBe(false);
    expect(overlapsSolid(solid, { ...plank, turn: 90 })).toBe(true);
    expect(overlapsSolid(solid, { ...plank, turn: 'random' })).toBe(true);
    expect(overlapsSolid(solid, { ...plank, z: 0.5, turn: 30 })).toBe(false);
    expect(overlapsSolid(solid, { ...plank, z: 0.3, turn: 30 })).toBe(true);
    expect(overlapsSolid(solid, { kind: 'ball', shape: 'sphere', size: [1, 1, 1], x: 0, z: 0.85 })).toBe(false);
  });
});

test('the Bot finds its way round walls to a Target on the other side', () => {
  const level: LevelSpec = openLevel([], {
    objects: [{ ...CUBE, z: -8 }],
    targets: ['crate'],
    timeLimit: 30,
    // A straight line leads into a dead end.
    obstacles: [wall(0, -5, 14), wall(-7, -2, 6, 90), wall(7, -2, 6, 90)],
  });

  expect(findRouteProblems(level)).toEqual([]);
  for (const seed of [1, 2, 3]) expect(runBot(physics, level, seed)).toMatchObject({ result: 'cleared', counts: true });
});

test('animals run round walls and never through them', () => {
  const flee = { type: 'flee', animals: { crate: { notice: 3, speed: 4, stamina: 30, rest: 1 } } } as const;
  const simulation = start(openLevel([{ ...CUBE, z: -4 }], { obstacles: [wall(0, -8, 16)], mechanics: [flee] }));

  drag(simulation, 0, -6, 6, () => {
    const [x, , z] = simulation.state.objects[0]!.position;
    if (Math.abs(x) < 8) expect(z).toBeGreaterThan(-7.4);
  });
  expect(swallowed(simulation)).toBeLessThanOrEqual(1);
});
