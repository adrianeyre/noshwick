import { describe, expect, test } from 'vitest';
import type { ObjectSpec, Simulation } from '../src/index.ts';
import { objectMargin } from '../src/level.ts';
import { halfExtent, massOf } from '../src/objects.ts';
import { createRandom } from '../src/random.ts';
import { CUBE, drag, openLevel, start, swallowed, wait } from './play.ts';

const POLE: ObjectSpec = { kind: 'pole', shape: 'cylinder', size: [0.35, 3.6, 0.35], onItsSide: true, x: 0, z: 0 };

/** Drags the hole to a point, at an even speed, and lets it settle. */
function goTo(simulation: Simulation, x: number, z: number, speed = 4, each = () => {}): void {
  const { hole } = simulation.state;
  const distance = Math.hypot(x - hole.x, z - hole.z);
  drag(simulation, x - hole.x, z - hole.z, distance / speed, each);
  wait(simulation, 0.6, each);
}

describe('objects that fit', () => {
  test.each<{ name: string; spec: Partial<ObjectSpec> }>([
    { name: 'cube', spec: {} },
    { name: 'turned cube', spec: { turn: 45 } },
    { name: 'sphere', spec: { shape: 'sphere', size: [1.5, 1.5, 1.5] } },
    { name: 'flat plate', spec: { size: [1.3, 0.2, 1.3] } },
    { name: 'tall block', spec: { size: [0.9, 3, 0.9] } },
  ])('a $name falls in, counts once and is removed', ({ spec }) => {
    const simulation = start(openLevel([{ ...CUBE, ...spec }], { tierMass: [100] }));

    drag(simulation, 0, -5, 2);
    wait(simulation, 2);

    const mass = massOf({ ...CUBE, ...spec });
    expect(simulation.state.objects[0]!.phase).toBe('swallowed');
    expect(simulation.state.meter).toBeCloseTo(mass / 100, 10);
    expect(simulation.state.score).toBe(Math.round(mass * 100));

    const { score, meter, objects } = simulation.state;
    wait(simulation, 2);
    expect(simulation.state).toMatchObject({ score, meter });
    expect(simulation.state.objects[0]).toEqual(objects[0]);
  });

  test('an object counts only once the whole of it is below the ground', () => {
    const simulation = start(openLevel([CUBE]));

    const checkDepth = () => {
      const [cube] = simulation.state.objects;
      const depth = -cube!.position[1];
      if (cube!.phase === 'swallowed') expect(depth).toBeGreaterThan(1.1 * Math.sqrt(3) * 0.5);
      else expect(depth).toBeLessThan(2);
    };
    drag(simulation, 0, -5, 2, checkDepth);
    wait(simulation, 1, checkDepth);

    expect(swallowed(simulation)).toBe(1);
  });

  test('a stack falls in from the bottom up', () => {
    const simulation = start(openLevel([0, 1.1, 2.2].map((raised) => ({ ...CUBE, raised }))));

    drag(simulation, 0, -5, 2);
    wait(simulation, 3);

    expect(swallowed(simulation)).toBe(3);
  });
});

test('objects stay where they are until something touches them', () => {
  const poles = [0, 10, 30, 45, 77, 90, 120, 155].map((turn, index) => ({ ...POLE, x: 5 * (index % 4) - 8, z: index < 4 ? 6 : 12, turn }));
  const others: ObjectSpec[] = [
    CUBE,
    { ...CUBE, x: 5, shape: 'sphere' },
    { ...CUBE, x: 10, shape: 'cylinder' },
    { ...CUBE, x: 15, shape: 'cylinder', onItsSide: true },
  ];
  const simulation = start(openLevel([...poles, ...others]));

  wait(simulation, 5);
  const settled = simulation.state.objects;
  for (const { spec, position } of settled) {
    expect(Math.hypot(position[0] - spec.x, position[2] - spec.z)).toBeLessThan(0.05);
  }
  wait(simulation, 15);

  expect(simulation.state.objects).toEqual(settled);
});

test.each([0, 30, 90])('a pole longer than the hole is wide tips in end first when turned by %i degrees', (turn) => {
  const simulation = start(openLevel([{ ...POLE, x: 8, turn }]));
  expect(POLE.size[1]).toBeGreaterThan(2 * simulation.state.hole.radius);
  const angle = (turn * Math.PI) / 180;
  // Along the ground, a positive turn takes the x axis towards negative z.
  const along = { x: Math.cos(angle), z: -Math.sin(angle) };
  let steepest = 0;

  // To beyond its end without crossing it, then along it.
  goTo(simulation, 8 - 5 * along.x, -5 * along.z);
  expect(simulation.state.objects[0]!.position[0]).toBeCloseTo(8, 1);
  goTo(simulation, 8, 0, 2, () => {
    const [x, , z] = simulation.state.objects[0]!.rotation;
    // The height of the pole's axis: 0 when lying flat, 1 when upright.
    steepest = Math.max(steepest, Math.abs(1 - 2 * (x * x + z * z)));
  });
  wait(simulation, 2);

  expect(simulation.state.objects[0]!.phase).toBe('swallowed');
  expect(steepest).toBeGreaterThan(0.4);
});

describe('objects that are too large', () => {
  test.each([
    { under: 'its centre', x: 0, z: 0 },
    { under: 'a corner', x: 1.1, z: 1.1 },
    { under: 'an edge', x: 1.1, z: 0 },
  ])('one stays still when the hole stops under $under and then leaves', ({ x, z }) => {
    const simulation = start(openLevel([{ ...CUBE, size: [2.2, 1, 2.2] }]));
    const heights: number[] = [];
    const note = () => heights.push(simulation.state.objects[0]!.position[1]);

    drag(simulation, x, -5 + z, 2);
    wait(simulation, 3, note);
    drag(simulation, 0, 12, 3);
    wait(simulation, 1, note);

    expect(swallowed(simulation)).toBe(0);
    expect(Math.max(...heights)).toBeLessThan(0.51);
    expect(Math.min(...heights)).toBeGreaterThan(0.49);
  });

  // These dip into the opening while they rest on the rim, unlike a box.
  test.each<{ name: string; spec: Partial<ObjectSpec> }>([
    { name: 'ball just too wide', spec: { shape: 'sphere', size: [2.05, 2.05, 2.05] } },
    { name: 'large ball', spec: { shape: 'sphere', size: [5, 5, 5] } },
    { name: 'drum on its side', spec: { shape: 'cylinder', size: [2.4, 1, 2.4], onItsSide: true } },
  ])('a $name can rest on the rim without falling in', ({ spec }) => {
    const simulation = start(openLevel([{ ...CUBE, ...spec }]));

    drag(simulation, 0, -5, 2);
    wait(simulation, 10);
    expect(simulation.state.objects[0]!.phase).toBe('standing');
    expect(simulation.state.objects[0]!.position[1]).toBeGreaterThan(0.1);

    drag(simulation, 0, 15, 2);
    wait(simulation, 2);
    expect(swallowed(simulation)).toBe(0);
  });

  test('one that did not fit falls in once the hole has grown', () => {
    const simulation = start(openLevel([{ ...CUBE, size: [2.2, 1, 2.2] }, { ...CUBE, z: 5 }], { tierMass: [0.5, 0.5, 0.3] }));
    goTo(simulation, 0, -5);
    expect(swallowed(simulation)).toBe(0);

    goTo(simulation, 0, 5);
    wait(simulation, 1);
    expect(simulation.state.tier).toBe(4);
    goTo(simulation, 0, -5);
    wait(simulation, 2);

    expect(swallowed(simulation)).toBe(2);
  });
});

test('an object beside the hole is not dragged along when it passes', () => {
  const simulation = start(openLevel([{ ...CUBE, x: 2.2 }]));

  drag(simulation, 0, -10, 3);

  expect(simulation.state.objects[0]!.position[0]).toBeCloseTo(2.2, 1);
  expect(simulation.state.objects[0]!.position[2]).toBeCloseTo(-5, 1);
});

/** Every shape at sizes around the hole's width, packed closely enough to knock into each other. */
function crowd(seed: number): ObjectSpec[] {
  const random = createRandom(seed);
  const side = () => 0.4 + 1.8 * random();
  return Array.from({ length: 49 }, (_, index): ObjectSpec => {
    const shape = (['box', 'cylinder', 'sphere', 'box'] as const)[index % 4]!;
    const width = side();
    return {
      kind: 'thing',
      shape,
      size: shape === 'box' ? [width, side() * 1.5, side()] : [width, side() * 1.5, width],
      x: ((index % 7) - 3) * 3.4,
      z: (Math.floor(index / 7) - 3) * 3.4,
      turn: 'random',
      onItsSide: index % 3 === 0,
      raised: 0.01,
    };
  });
}

/** Checks that everything left is resting on the ground, not in it, stuck in the rim or lost beneath. */
function expectNothingStuck(simulation: Simulation): void {
  for (const { spec, phase, position, rotation } of simulation.state.objects) {
    if (phase === 'swallowed') continue;
    expect(phase).toBe('standing');
    expect(position[1] - halfExtent(spec, rotation, 1), JSON.stringify(spec)).toBeGreaterThan(-0.05);
  }
}

// In crowds 243 and 299, a box that almost fits wedges in the opening.
test.each([1, 2, 3, 4, 5, 6, 243, 299])('nothing falls through the ground or sticks in the rim, in crowd %i', (seed) => {
  const random = createRandom(seed + 100);
  const simulation = start(openLevel(crowd(seed), { tierMass: [6, 20], timeLimit: 600 }), seed);

  for (let move = 0; move < 40; move += 1) {
    // Every so often the hole narrows around whatever is falling in.
    if (move % 5 === 4) simulation.shrink(0.5, 1);
    goTo(simulation, (random() - 0.5) * 30, (random() - 0.5) * 30, 3 + 5 * random());
  }
  goTo(simulation, -16, 16);
  wait(simulation, 4);

  expect(swallowed(simulation)).toBeGreaterThan(10);
  expectNothingStuck(simulation);
});

describe('the edge of the Level', () => {
  test.each([0, 3])('the whole hole stays inside it after growing %i times', (grown) => {
    const tierMass = Array.from({ length: grown }, () => 0.1);
    const simulation = start(openLevel([], {
      width: 30, depth: 24, tierMass, objects: [CUBE, { ...CUBE, kind: 'too large', size: [6, 1, 6], x: 6, z: 6 }], targets: ['too large'],
    }));
    drag(simulation, 0, -5, 2);
    wait(simulation, 2);
    const { radius } = simulation.state.hole;
    expect(simulation.state.tier).toBe(1 + grown);

    for (const [x, z] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1]] as const) {
      drag(simulation, x * 60, z * 60, 4, () => {
        const { hole } = simulation.state;
        expect(Math.abs(hole.x) + hole.radius).toBeLessThanOrEqual(15 + 1e-9);
        expect(Math.abs(hole.z) + hole.radius).toBeLessThanOrEqual(12 + 1e-9);
      });
    }
    wait(simulation, 3);

    expect(simulation.state.hole.x).toBeCloseTo(15 - radius, 2);
    expect(simulation.state.hole.z).toBeCloseTo(12 - radius, 2);
  });

  test('a hole that grows beside the edge is pushed back inside', () => {
    const level = openLevel([{ ...CUBE, x: 18.5 }], { tierMass: [0.1, 0.1, 0.1] });
    const simulation = start(level);
    const checkInside = () =>
      expect(simulation.state.hole.x + simulation.state.hole.radius).toBeLessThanOrEqual(20 + 1e-9);

    drag(simulation, 0, -5, 2);
    drag(simulation, 30, 0, 5, checkInside);
    wait(simulation, 3, checkInside);

    expect(simulation.state.tier).toBe(4);
  });

  test.each([0, 5])('an object in the corner can be swallowed after growing %i times', (grown) => {
    const tierMass = Array.from({ length: grown }, () => 0.1);
    const crate: ObjectSpec = { ...CUBE, size: [0.6, 0.6, 0.6] };
    const corner = 20 - objectMargin(openLevel([], { tierMass })) - 0.3;
    const simulation = start(openLevel([crate, { ...crate, x: corner - 0.001, z: -corner + 0.001 }], {
      tierMass, targets: [crate.kind],
    }));
    drag(simulation, 0, -5, 2);
    wait(simulation, 2);

    drag(simulation, 40, -40, 6);
    wait(simulation, 3);

    expect(simulation.state.result).toBe('cleared');
  });

  test('objects knocked at the edge stay within reach', () => {
    const ball: ObjectSpec = { ...CUBE, shape: 'sphere', size: [1.6, 1.6, 1.6] };
    const level = openLevel(
      [-6, -3, 0, 3, 6].flatMap((z) => [-1, 1].map((side) => ({ ...ball, x: side * 17, z }))),
      { tierMass: [], timeLimit: 200 },
    );
    const simulation = start(level);
    const limit = 20 - objectMargin(level);
    for (const [x, z] of [[17, -8], [17.5, 8], [16, 0], [-17, 8], [-17.5, -8], [-16, 0]] as const) {
      goTo(simulation, x, z, 12, () => {
        for (const { position, phase } of simulation.state.objects) {
          if (phase === 'swallowed') continue;
          expect(Math.abs(position[0])).toBeLessThan(limit);
          expect(Math.abs(position[2])).toBeLessThan(limit);
        }
      });
    }
  });
});
