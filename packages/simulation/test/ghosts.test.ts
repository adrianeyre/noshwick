import { describe, expect, test } from 'vitest';
import {
  findMassProblems, loadLevel, parseLevel, proveLevel, tierRadius,
  type LevelDraft, type LevelSpec, type MechanicSettings, type ObjectSpec, type Obstacle,
} from '../src/index.ts';
import { keepOut } from '../src/solid.ts';
import { toSolid } from '../src/obstacles.ts';
import { drag, openLevel, physics, start, wait } from './play.ts';

type Haunt = Extract<MechanicSettings, { type: 'haunt' }>;

/** Too small to count as steering, but it starts the timer. */
const NUDGE = { x: 1e-6, z: 0 };
const HAUNT: Haunt = { type: 'haunt', ghosts: 1, kinds: ['chair', 'sofa', 'clock'], first: 0, rest: 0.5, warning: 1, distance: 8, speed: 3 };
const CHAIR: ObjectSpec = { kind: 'chair', shape: 'box', size: [1, 2, 1], x: 0, z: 0 };
const SOFA: ObjectSpec = { kind: 'sofa', shape: 'box', size: [2.8, 1.2, 1.2], x: 0, z: 0 };
const CLOCK: ObjectSpec = { kind: 'clock', shape: 'box', size: [1.6, 4.3, 1.1], x: 0, z: 0 };
const WALLS: readonly Obstacle[] = [
  { type: 'wall', x: 9, z: 4, length: 16, turn: 90, look: 'stone' },
  { type: 'wall', x: -10, z: -8, length: 14, turn: 0, look: 'stone' },
  { type: 'wall', x: -9, z: 9, length: 10, turn: 45, look: 'stone' },
];

/** Whether a hole of the last Tier, which is the widest, can get its rim well under the middle of an object. */
function canReach(level: LevelSpec, [x, , z]: readonly [number, number, number]): boolean {
  const radius = tierRadius(level.tierMass.length + 1);
  const solids = (level.obstacles ?? []).flatMap((item) => (item.type === 'wall' ? [toSolid(item)] : []));
  const hole = keepOut({ x, z }, radius, solids, level.width / 2 - radius, level.depth / 2 - radius);
  return hole !== null && Math.hypot(hole.x - x, hole.z - z) <= radius * 0.95;
}

/** Furniture all over a house, some of it close to its edges and walls. */
function furnish(level: Partial<LevelSpec>, ghosts: number): LevelSpec {
  const places = [[-16, -16], [16, -16], [-16, 16], [16, 15], [0, -17], [5.5, 4], [12, 6], [12.5, -4], [-10, -11.5], [-12, -4.5], [-5, 4], [-15, 9], [0, 10], [4, -9], [-4, -9]] as const;
  const objects = places.map(([x, z], index) => ({ ...[CHAIR, SOFA, CLOCK][index % 3]!, x, z, turn: index % 2 === 0 ? 0 : 90 }));
  return openLevel(objects, { mechanics: [{ ...HAUNT, ghosts }], ...level });
}

describe('ghosts never put a piece where it cannot be reached', () => {
  test.each([
    ['in an open house', {}],
    ['among walls', { obstacles: WALLS }],
    ['when the hole will be very wide', { tierMass: [500, 500, 500], width: 44, depth: 44 }],
    ['among walls, when the hole will be wide', { tierMass: [500, 500], obstacles: WALLS, width: 44, depth: 44 }],
  ])('%s', (_name, level) => {
    for (const seed of [1, 2, 3, 4]) {
      const house = furnish(level, 5);
      const simulation = start(house, seed);
      simulation.step(NUDGE);
      const moved = new Set<number>();
      wait(simulation, 80, () => {
        for (const { phase, object } of simulation.state.ghosts) if (phase === 'moving') moved.add(object!);
      });
      wait(simulation, 1);
      const { objects } = simulation.state;
      expect(moved.size, `with seed ${seed}`).toBeGreaterThan(8);
      for (const index of moved) {
        const { position, spec, rotation } = objects[index]!;
        const where = `${spec.kind} ${index} at ${position.map((at) => at.toFixed(2)).join(', ')} with seed ${seed}`;
        expect(canReach(house, position), where).toBe(true);
        expect(Math.abs(position[1] - spec.size[1] / 2), `height of the ${where}`).toBeLessThan(0.1);
        expect(Math.hypot(rotation[0], rotation[2]), `lean of the ${where}`).toBeLessThan(0.05);
      }
      simulation.free();
    }
  }, 120_000);

  test('in the corner of two walls, beside the edge or in a gap that is too narrow for the hole', () => {
    // The gap between the two walls is wide enough for a chair, but not for the hole at its last Tier.
    const gap: Obstacle[] = [-1, 1].map((side) => ({ type: 'wall', x: 6, z: side * 2, length: 14, turn: 0, look: 'stone' }));
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const house = openLevel([-4, 0, 4].map((z) => ({ ...CHAIR, x: -4, z })), { width: 44, depth: 44, obstacles: gap, tierMass: [500, 500, 500], mechanics: [{ ...HAUNT, ghosts: 3, distance: 20 }] });
      const simulation = start(house, seed);
      drag(simulation, 0, 10, 2);
      wait(simulation, 60);
      wait(simulation, 1);
      for (const { position, spec } of simulation.state.objects.slice(0, 3)) {
        expect(canReach(house, position), `${spec.kind} at ${position.map((at) => at.toFixed(2)).join(', ')} with seed ${seed}`).toBe(true);
      }
      simulation.free();
    }
  }, 60_000);
});

describe('ghosts always warn', () => {
  test('for the whole warning, during which the piece stays where it is', () => {
    const simulation = start(furnish({}, 5), 2);
    simulation.step(NUDGE);
    const warned = new Map<number, { readonly object: number; ticks: number; readonly x: number; readonly z: number }>();
    let moves = 0;
    let last: readonly string[] = [];
    wait(simulation, 60, () => {
      const { ghosts, objects } = simulation.state;
      ghosts.forEach(({ phase, object }, index) => {
        if (phase === 'warning') {
          const [x, , z] = objects[object!]!.position;
          const now = warned.get(index);
          if (last[index] !== 'warning') warned.set(index, { object: object!, ticks: 1, x, z });
          else now!.ticks += 1;
        } else if (phase === 'moving' && last[index] !== 'moving') {
          const before = warned.get(index)!;
          expect(last[index]).toBe('warning');
          expect(object).toBe(before.object);
          expect(before.ticks).toBeGreaterThanOrEqual(HAUNT.warning * 60 - 1);
          const [x, , z] = objects[object!]!.position;
          expect(Math.hypot(x - before.x, z - before.z)).toBeLessThan(0.05);
          moves += 1;
        }
      });
      last = ghosts.map(({ phase }) => phase);
    });
    expect(moves).toBeGreaterThan(20);
  }, 60_000);
});

/** Where the hole goes, how wide it is and how fast it can go on a fixed tour, and how near a ghost it comes. */
function tour(mechanics: MechanicSettings[]) {
  const simulation = start(openLevel([{ ...SOFA, z: -9 }, { ...CLOCK, x: 8, z: 0 }], { mechanics }));
  const way: unknown[] = [];
  let closest = Infinity;
  const note = () => {
    const { hole, topSpeed, ghosts } = simulation.state;
    way.push([hole.x, hole.z, hole.radius, topSpeed]);
    for (const { x, z } of ghosts) closest = Math.min(closest, Math.hypot(x - hole.x, z - hole.z));
  };
  simulation.step(NUDGE);
  wait(simulation, 4, note);
  // Neither piece fits a hole of the first Tier, so it can pass beneath them and the ghosts that hold them.
  for (const [x, z] of [[0, -9], [8, 9], [-8, -9], [0, 9]] as const) drag(simulation, x, z, 1.2, note);
  simulation.free();
  return { way, closest };
}

test('ghosts never shrink, slow or push the hole, even where it goes right through them', () => {
  const haunted = tour([{ ...HAUNT, ghosts: 3 }]);
  expect(haunted.closest).toBeLessThan(1);
  expect(haunted.way).toEqual(tour([]).way);
});

const HOUSE: LevelDraft = {
  version: 1, world: 'testing ground', seed: 5, timeLimit: 60, tierMass: [3, 6],
  objects: {
    book: { shape: 'box', size: [1, 0.5, 0.8], material: 'soft' },
    chair: { shape: 'box', size: [1, 1.6, 1], material: 'wood' },
    armchair: { shape: 'box', size: [2, 1.6, 1.8], material: 'soft' },
  },
  targets: ['chair', 'armchair'],
  mechanics: [{ type: 'haunt', ghosts: 3, kinds: ['chair', 'armchair'], first: 1, rest: 1 }],
  obstacles: [{ type: 'wall', x: 0, z: -8, length: 10, turn: 0 }],
  layout: {
    width: 34,
    depth: 34,
    placements: [
      ...Array.from({ length: 12 }, (_, index) => ({ kind: 'book', x: ((index * 5) % 24) - 12, z: 4 + (index % 3) * 3 })),
      ...Array.from({ length: 7 }, (_, index) => ({ kind: 'chair', x: index * 4 - 12, z: -4 })),
      { kind: 'armchair', x: -8, z: -12 },
      { kind: 'armchair', x: 0, z: -12 },
      { kind: 'armchair', x: 8, z: -12 },
    ],
  },
};

test('the Bot can clear a Level whose Targets the ghosts move, which passes the enough-mass check', () => {
  const level = loadLevel(parseLevel(HOUSE));
  expect(findMassProblems(level)).toEqual([]);
  expect(proveLevel(physics, level, HOUSE.seed)).toMatchObject({ passed: true });
}, 60_000);
