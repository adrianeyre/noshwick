import { describe, expect, test } from 'vitest';
import { LevelError, loadLevel, parseLevel, proveLevel, topSpeed, type LevelSpec, type MechanicSettings, type ObjectSpec, type Simulation } from '../src/index.ts';
import { drag, openLevel, physics, start, swallowed, wait } from './play.ts';

type Flee = Extract<MechanicSettings, { type: 'flee' }>;
type Animal = Flee['animals'][string];

const SHEEP: ObjectSpec = { kind: 'sheep', shape: 'box', size: [0.95, 1.25, 1.5], x: 0, z: -5 };
const USUAL: Animal = { notice: 3, speed: 3, stamina: 4, rest: 3 };
/** As fast, as watchful and as tireless as an animal can be. */
const WILDEST: Animal = { notice: 20, speed: 5.5, stamina: 60, rest: 0 };

const flee = (sheep: Partial<Animal> = {}): Flee => ({ type: 'flee', animals: { sheep: { ...USUAL, ...sheep } } });

function gap({ state: { hole, objects } }: Simulation, index = 0): number {
  const [x, , z] = objects[index]!.position;
  return Math.hypot(x - hole.x, z - hole.z) - hole.radius;
}

/** Steers straight at an object at the hole's top speed until it is swallowed. Returns the seconds taken. */
function chase(simulation: Simulation, seconds: number, each = () => {}): number {
  const pace = topSpeed(1) / 60;
  for (let tick = 1; tick <= seconds * 60; tick += 1) {
    const { hole, objects } = simulation.state;
    const [x, , z] = objects[0]!.position;
    const away = Math.hypot(x - hole.x, z - hole.z);
    const share = Math.min(1, pace / (away || 1));
    simulation.step({ x: (x - hole.x) * share, z: (z - hole.z) * share });
    each();
    if (simulation.state.objects[0]!.phase === 'swallowed') return tick / 60;
  }
  return Infinity;
}

const play = () => {
  const simulation = start(openLevel([SHEEP, { ...SHEEP, x: 2 }], { mechanics: [flee()] }), 7);
  drag(simulation, 3, -9, 4);
  return simulation.state.objects.map(({ position }) => position);
};

/** A Level file with two flocks. */
const file = (animals: Record<string, unknown>) => ({
  version: 1,
  world: 'testing ground',
  seed: 1,
  timeLimit: 60,
  tierMass: [6],
  objects: {
    sheep: { shape: 'box', size: [0.95, 1.25, 1.5], material: 'soft' },
    hen: { shape: 'box', size: [0.6, 0.9, 0.9], material: 'soft' },
    crate: { shape: 'box', size: [1.1, 0.9, 0.9], material: 'wood' },
  },
  targets: ['sheep', 'hen'],
  layout: {
    width: 30,
    depth: 30,
    placements: [
      ...[-6, -3, 0, 3, 6].map((x) => ({ kind: 'sheep', x, z: -7, turn: 'random' })),
      ...[-6, -2, 2, 6].map((x) => ({ kind: 'hen', x, z: 7, turn: 'random' })),
      ...[-8, 8].flatMap((x) => [-3, 0, 3].map((z) => ({ kind: 'crate', x, z }))),
    ],
  },
  mechanics: [{ type: 'flee', animals }],
});

const problems = (animals: Record<string, unknown>) => {
  try {
    parseLevel(file(animals));
    return [];
  } catch (error) {
    return (error as LevelError).message.split('\n');
  }
};

describe('animals that run away', () => {
  test('an animal stands still until the hole comes near', () => {
    const simulation = start(openLevel([{ ...SHEEP, z: -8 }], { mechanics: [flee()] }));

    wait(simulation, 3);

    expect(simulation.state.objects[0]!.position[2]).toBeCloseTo(-8, 1);
  });

  test('it runs away from the hole once it notices it, facing the way that it runs', () => {
    const simulation = start(openLevel([{ ...SHEEP, z: -7 }], { mechanics: [flee()] }));

    drag(simulation, 0, -3, 1);
    const before = simulation.state.objects[0]!.position;
    wait(simulation, 1);
    const { position, rotation } = simulation.state.objects[0]!;

    expect(position[2]).toBeLessThan(before[2] - 0.5);
    // Half a turn about the vertical, from facing +z to facing -z.
    expect(Math.abs(rotation[1])).toBeGreaterThan(0.9);
    expect(gap(simulation)).toBeGreaterThan(3);
  });

  test('it calms down once it is far enough away', () => {
    const simulation = start(openLevel([SHEEP], { mechanics: [flee()] }));

    wait(simulation, 5);
    const [x, , z] = simulation.state.objects[0]!.position;
    wait(simulation, 2);

    expect(gap(simulation)).toBeGreaterThan(3);
    expect(gap(simulation)).toBeLessThan(6);
    expect(simulation.state.objects[0]!.position[0]).toBeCloseTo(x, 2);
    expect(simulation.state.objects[0]!.position[2]).toBeCloseTo(z, 2);
  });

  test('only the kinds that the Level names run away', () => {
    const crate: ObjectSpec = { ...SHEEP, kind: 'crate', x: 2, z: -4 };
    const simulation = start(openLevel([SHEEP, crate], { mechanics: [flee()] }));

    wait(simulation, 2);

    expect(gap(simulation, 0)).toBeGreaterThan(3);
    expect(simulation.state.objects[1]!.position[0]).toBeCloseTo(2, 1);
  });

  test('notice distance, speed and tiredness can be set for each kind', () => {
    const goat: ObjectSpec = { ...SHEEP, kind: 'goat', x: 12, z: 0 };
    const mechanics: MechanicSettings[] = [{ type: 'flee', animals: { sheep: USUAL, goat: { ...USUAL, notice: 14, speed: 5 } } }];
    const simulation = start(openLevel([{ ...SHEEP, x: -8, z: 0 }, goat], { mechanics }));

    wait(simulation, 0.8);

    // The goat notices the hole from further away than the sheep does.
    expect(simulation.state.objects[0]!.position[0]).toBeCloseTo(-8, 1);
    expect(simulation.state.objects[1]!.position[0]).toBeGreaterThan(13);
  });

  test('it slows down when it is tired, and recovers', () => {
    const settings = { notice: 20, speed: 2, stamina: 2, rest: 2 };
    const simulation = start(openLevel([{ ...SHEEP, x: -18, z: 0 }], { width: 90, mechanics: [flee(settings)] }));
    // Starts beyond the hole and is never caught up with, so only tiredness changes its speed.
    drag(simulation, -6, 0, 1);
    const speeds = [0, 1, 2].map(() => {
      const from = simulation.state.objects[0]!.position[0];
      wait(simulation, 0.8);
      const speed = (from - simulation.state.objects[0]!.position[0]) / 0.8;
      wait(simulation, 1.2);
      return speed;
    });

    expect(speeds[0]).toBeGreaterThan(1.8);
    expect(speeds[1]).toBeLessThan(1);
    expect(speeds[2]).toBeGreaterThan(1.8);
  });
});

describe('avoiding things', () => {
  test('it runs around solid objects without touching them', () => {
    // A row of heavy blocks straight behind it.
    const blocks: ObjectSpec[] = [-3, 0, 3].map((x) => ({ kind: 'block', shape: 'box', size: [2.9, 2, 1], x, z: -9, turn: 0 }));
    const simulation = start(openLevel([{ ...SHEEP, z: -6 }, ...blocks], { mechanics: [flee({ notice: 6, stamina: 60 })] }));

    drag(simulation, 0, -3, 1.5);
    wait(simulation, 4);

    for (const [index, { x, z }] of blocks.entries()) {
      const [nowX, , nowZ] = simulation.state.objects[index + 1]!.position;
      expect(Math.hypot(nowX - x, nowZ - z)).toBeLessThan(0.05);
    }
    expect(gap(simulation)).toBeGreaterThan(4);
  });

  test('a flock stays in the Level, on its feet, however it is chased', () => {
    const flock = Array.from({ length: 9 }, (_, index) => ({ ...SHEEP, x: ((index % 3) - 1) * 2.2, z: -6 - Math.floor(index / 3) * 2.2 }));
    const fences: ObjectSpec[] = [-6, 6].map((x) => ({ kind: 'fence', shape: 'box', size: [2.4, 1.15, 0.34], x, z: -8, turn: 70 }));
    const simulation = start(openLevel([...flock, ...fences], { mechanics: [flee(WILDEST)] }), 4);

    const inside = () => {
      for (const [index, { position, phase }] of simulation.state.objects.slice(0, flock.length).entries()) {
        if (phase !== 'standing') continue;
        expect(Math.abs(position[0])).toBeLessThan(20);
        expect(Math.abs(position[2])).toBeLessThan(20);
        // Upright: its middle is still at half its height.
        if (gap(simulation, index) > 1) expect(position[1]).toBeCloseTo(SHEEP.size[1] / 2, 1);
      }
    };
    for (const [x, z] of [[0, -10], [14, 0], [0, 24], [-28, 0], [0, -20]] as const) drag(simulation, x, z, 3, inside);

    expect(swallowed(simulation)).toBeLessThan(flock.length);
  });

  test('runs repeat exactly', () => {
    expect(play()).toEqual(play());
  });
});

describe('catching', () => {
  const corners = [-1, 1].flatMap((x) => [-1, 1].map((z) => ({ x: x * 16.5, z: z * 16.5 })));

  test.each(corners)('the wildest animal can be caught in the corner at $x, $z by a hole at its starting size and speed', ({ x, z }) => {
    for (let seed = 1; seed <= 5; seed += 1) {
      const simulation = start(openLevel([{ ...SHEEP, x, z }], { targets: ['sheep'], mechanics: [flee(WILDEST)] }), seed);

      expect(chase(simulation, 25)).toBeLessThan(25);
      simulation.free();
    }
  });

  test('a cornered animal stands still and is swallowed', () => {
    // Fences close off every way out but the one that the hole comes from.
    const pen: ObjectSpec[] = [
      { kind: 'wall', shape: 'box', size: [8, 2, 1], x: 0, z: -11 },
      { kind: 'wall', shape: 'box', size: [1, 2, 6], x: -2.2, z: -7.4 },
      { kind: 'wall', shape: 'box', size: [1, 2, 6], x: 2.2, z: -7.4 },
    ];
    const simulation = start(openLevel([{ ...SHEEP, z: -9.2 }, ...pen], { mechanics: [flee(WILDEST)] }));

    wait(simulation, 1);
    const [x, , z] = simulation.state.objects[0]!.position;
    expect(Math.hypot(x, z + 9.2)).toBeLessThan(1);

    expect(chase(simulation, 10)).toBeLessThan(10);
  });

  test('an animal with the hole beneath it no longer runs', () => {
    const simulation = start(openLevel([{ ...SHEEP, x: 0.2, z: 0 }], { mechanics: [flee(WILDEST)] }));

    wait(simulation, 2);

    expect(swallowed(simulation)).toBe(1);
  });
});

describe('in a Level file', () => {
  test('the Bot clears a Level full of animals that run away', () => {
    const level: LevelSpec = loadLevel(parseLevel(file({ sheep: USUAL, hen: { notice: 2.5, speed: 4, stamina: 2, rest: 3 } })));

    expect(proveLevel(physics, level, 1)).toMatchObject({ passed: true });
  });

  test('settings that would break a Level are rejected', () => {
    expect(problems({ sheep: { ...USUAL, speed: 6 } })).toEqual([expect.stringMatching(/^mechanics\[0\]\.animals\.sheep\.speed: /)]);
    expect(problems({ sheep: { ...USUAL, notice: 0 } })).toEqual([expect.stringMatching(/^mechanics\[0\]\.animals\.sheep\.notice: /)]);
    expect(problems({})).toEqual([expect.stringMatching(/^mechanics\[0\]\.animals: must name/)]);
    expect(problems({ wolf: USUAL })).toEqual(['mechanics[0].animals.wolf: "wolf" is not one of this Level\'s objects']);
  });
});
