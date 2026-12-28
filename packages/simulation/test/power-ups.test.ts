import { describe, expect, test } from 'vitest';
import { findRadarTargets, runBot, type ObjectSpec, type Obstacle, type PowerUp, type PowerUpType } from '../src/index.ts';
import { Growth, tierRadius } from '../src/growth.ts';
import { halfExtent } from '../src/objects.ts';
import { Effects, GIANT_SCALE } from '../src/power-ups.ts';
import { CUBE, CUBE_MASS, belt, drag, openLevel, physics, start, swallowed, wait } from './play.ts';

type Timed = Exclude<PowerUp, { type: 'shield' }>;
const timed = (type: Timed['type'], x: number, z: number, seconds = 5): Timed => ({ type, x, z, size: 1, seconds });
const shield = (x: number, z: number): PowerUp => ({ type: 'shield', x, z, size: 1 });
const bomb = (x: number, z: number): Obstacle => ({ type: 'bomb', x, z, scale: 0.5, seconds: 3, size: 1 });

/** The Power-ups that are working, with the seconds that each has left. */
const effectsOf = ({ state }: ReturnType<typeof start>) => new Map(state.effects.map(({ type, left }) => [type, left]));

const settle = (growth: Growth, widening: number) => {
  for (let tick = 0; tick < 90; tick += 1) growth.tick(widening);
  return growth.radius;
};

describe('collecting', () => {
  test('a Power-up works as soon as it is swallowed, is gone, and ends after its time', () => {
    const simulation = start(openLevel([], { powerUps: [timed('radar', 0, -4, 2)] }));
    let collectedAt = 0;
    drag(simulation, 0, -4, 1);
    wait(simulation, 1, () => {
      if (collectedAt > 0 || simulation.state.objects[1]!.phase !== 'swallowed') return;
      collectedAt = simulation.state.tick;
      expect(effectsOf(simulation).get('radar')).toBeCloseTo(2, 1);
      expect(simulation.state.effects[0]!.share).toBeGreaterThan(0.98);
    });
    expect(collectedAt).toBeGreaterThan(0);
    expect(simulation.state).toMatchObject({ meter: 1, score: 0, combo: { count: 0 } });

    wait(simulation, 2);
    expect(simulation.state.effects).toEqual([]);
    expect(simulation.state.objects[1]!.phase).toBe('swallowed');
  });

  test('the same one again starts its time again, and never adds to it', () => {
    const effects = new Effects();
    effects.collect(timed('giant', 0, 0, 4));
    for (let tick = 0; tick < 180; tick += 1) effects.endStep();
    expect(effects.active[0]!.left).toBeCloseTo(1, 5);
    effects.collect(timed('giant', 0, 0, 4));

    expect(effects.active).toEqual([{ type: 'giant', left: 4, share: 1 }]);
    expect(effects.widening).toBe(GIANT_SCALE);
    // One that is shorter doesn't cut it short.
    effects.collect(timed('giant', 0, 0, 1));
    expect(effects.active[0]!.left).toBe(4);
  });

  test('different ones work side by side', () => {
    const effects = new Effects();
    for (const type of ['magnet', 'freeze', 'giant', 'radar'] as const) effects.collect(timed(type, 0, 0));
    effects.collect(shield(0, 0));

    expect(effects.active.map(({ type }) => type)).toEqual(['magnet', 'freeze', 'giant', 'radar', 'shield']);
  });

  test('none is carried over into another attempt', () => {
    const level = openLevel([], { powerUps: [timed('magnet', 0, -3, 60), shield(0, -5)] });
    const first = start(level);
    drag(first, 0, -5, 1.5);
    wait(first, 1);
    expect(first.state.effects).toHaveLength(2);

    expect(start(level).state.effects).toEqual([]);
    expect(start(level).state.objects.every(({ phase }) => phase === 'standing')).toBe(true);
  });
});

describe('Freeze', () => {
  test('stops the timer for exactly its time, while everything else goes on', () => {
    const simulation = start(openLevel([{ ...CUBE, x: -10, z: 8 }], { powerUps: [timed('freeze', 0, -4, 3)], mechanics: [belt([[-15, 8], [15, 8]])] }));
    drag(simulation, 0, -4, 1);
    wait(simulation, 1);
    const frozen = simulation.state;
    expect(effectsOf(simulation).get('freeze')).toBeGreaterThan(1.5);
    drag(simulation, 3, 0, 1);

    expect(simulation.state.timeLeft).toBe(frozen.timeLeft);
    expect(simulation.state.hole.x).toBeGreaterThan(2);
    expect(simulation.state.objects[0]!.position[0]).toBeGreaterThan(frozen.objects[0]!.position[0] + 0.9);

    wait(simulation, 4);
    // Seven seconds have gone by, and three of them were free.
    expect(simulation.state.timeLeft).toBeCloseTo(90 - 7 + 3, 5);
  });
});

describe('Magnet', () => {
  const CRATE: ObjectSpec = { ...CUBE, x: 3, z: -4 };

  test('pulls nearby objects in, and leaves those further away', () => {
    const level = openLevel([CRATE, { ...CUBE, x: 9, z: -4 }], { powerUps: [timed('magnet', 0, -4, 6)] });
    const simulation = start(level);
    drag(simulation, 0, -4, 1);
    wait(simulation, 4);

    expect(simulation.state.objects[0]!.phase).toBe('swallowed');
    expect(simulation.state.objects[1]!.position[0]).toBeCloseTo(9, 2);
  });

  test('brings an object that is too large to the rim, where physics keeps it out', () => {
    const rock: ObjectSpec = { kind: 'rock', shape: 'box', size: [2.4, 2.4, 2.4], x: 4, z: -4 };
    const simulation = start(openLevel([rock], { powerUps: [timed('magnet', 0, -4, 6)] }));
    drag(simulation, 0, -4, 1);
    wait(simulation, 8);
    const { phase, position } = simulation.state.objects[0]!;

    expect(phase).toBe('standing');
    expect(position[0]).toBeLessThan(3.6);
    expect(position[0]).toBeGreaterThan(2);
    // And there it stays once the Magnet has ended.
    wait(simulation, 2);
    expect(simulation.state.objects[0]!.position[0]).toBeCloseTo(position[0], 1);
  });

  test('leaves bombs, whatever is behind a wall, and Targets that are out of turn', () => {
    const wall: Obstacle = { type: 'wall', x: -2, z: -4, length: 6, turn: 90, look: 'stone' };
    const simulation = start(
      openLevel([], {
        objects: [{ ...CUBE, kind: 'cow', x: 15, z: 15 }, { ...CUBE, kind: 'hen', x: 0, z: -7.5 }, { ...CUBE, x: -3.5, z: -4 }],
        targets: ['cow', 'hen'],
        obstacles: [wall, bomb(2.5, -4)],
        powerUps: [timed('magnet', 0, -4, 6)],
        specialRules: [{ type: 'sorting', penalty: 3 }],
      }),
    );
    const before = simulation.state.objects.map(({ position }) => position[0]);
    drag(simulation, 0, -4, 1);
    wait(simulation, 4);

    expect(swallowed(simulation)).toBe(1);
    for (const index of [1, 2, 3]) expect(simulation.state.objects[index]!.position[0]).toBeCloseTo(before[index]!, 1);
  });
});

describe('Giant', () => {
  test('widens the hole by half, and afterwards it returns to its Tier', () => {
    const simulation = start(openLevel([], { powerUps: [timed('giant', 0, -4, 3)] }));
    drag(simulation, 0, -4, 1);
    wait(simulation, 1.5);
    expect(simulation.state).toMatchObject({ tier: 1, hole: { radius: 1.5 } });

    wait(simulation, 3);
    expect(simulation.state).toMatchObject({ tier: 1, hole: { radius: 1 } });
  });

  test('mass swallowed meanwhile counts towards the next Tier, which the hole then has', () => {
    const wide: ObjectSpec = { kind: 'chest', shape: 'box', size: [1.8, 1, 1.8], x: 0, z: -9 };
    const simulation = start(openLevel([wide], { powerUps: [timed('giant', 0, -4, 4)], tierMass: [3, 3] }));
    drag(simulation, 0, -9, 2.5);
    wait(simulation, 1.2);
    expect(simulation.state).toMatchObject({ tier: 2, meter: expect.closeTo((1.8 * 1.8 - 3) / 3, 5) });
    expect(simulation.state.hole.radius).toBeCloseTo(1.35 * 1.5, 2);

    wait(simulation, 4);
    expect(simulation.state.hole.radius).toBe(1.35);
  });

  test('with a Shrink both apply at once, whichever came first, and each ends by itself', () => {
    const growth = new Growth([1]);
    growth.add(1);
    growth.shrink(0.6, 4);
    expect(settle(growth, GIANT_SCALE)).toBeCloseTo(tierRadius(2) * 0.6 * 1.5, 5);
    expect(settle(growth, 1)).toBeCloseTo(tierRadius(2) * 0.6, 5);
    settle(growth, 1);
    expect(settle(growth, GIANT_SCALE)).toBeCloseTo(tierRadius(2) * 1.5, 5);
    growth.shrink(0.6, 4);
    expect(settle(growth, GIANT_SCALE)).toBeCloseTo(tierRadius(2) * 0.6 * 1.5, 5);
  });

  test('a bomb during Giant does the same in a whole Level', () => {
    const simulation = start(openLevel([], { powerUps: [timed('giant', 0, -3, 6)], obstacles: [bomb(0, -7)] }));
    drag(simulation, 0, -7, 2);
    wait(simulation, 1.5);
    expect(simulation.state.hole.radius).toBeCloseTo(0.75, 3);
    wait(simulation, 2);
    expect(simulation.state.hole.radius).toBeCloseTo(1.5, 1);
    wait(simulation, 4);
    expect(simulation.state.hole.radius).toBe(1);
  });

  const SHAPES = [
    { shape: 'box', size: [2, 2, 2] },
    { shape: 'box', size: [1.2, 3, 1.2] },
    { shape: 'box', size: [4, 0.8, 0.8] },
    { shape: 'sphere', size: [2.4, 2.4, 2.4] },
    { shape: 'sphere', size: [2.05, 2.05, 2.05] },
    { shape: 'cylinder', size: [2.4, 1, 2.4] },
    { shape: 'cylinder', size: [2.2, 2.6, 2.2] },
  ] as const;
  test.each(SHAPES)('a $shape of $size is never stuck when Giant ends, at any moment of its fall', (look) => {
    for (const x of [-0.6, 0, 0.7]) {
      for (const seconds of [0.3, 0.45, 0.6, 0.8, 1.2]) {
        const object: ObjectSpec = { kind: 'thing', ...look, x, z: -6, turn: 20 };
        const simulation = start(openLevel([object], { powerUps: [{ ...timed('giant', 0, 0, 1.2 + seconds), size: 0.6 }] }));
        drag(simulation, 0, -6, 1);
        wait(simulation, seconds + 3);
        drag(simulation, 6, 0, 1);
        wait(simulation, 3);

        const { phase, position, rotation, spec } = simulation.state.objects[0]!;
        const lowest = position[1] - halfExtent(spec, rotation, 1);
        expect(phase === 'swallowed' || lowest > -0.05, `x ${x}, ${seconds} s: ${phase}, ${lowest}`).toBe(true);
        simulation.free();
      }
    }
  });

  test('a Level that is too small for it is refused', () => {
    expect(() => start(openLevel([], { width: 2.9, objects: [{ ...CUBE, size: [0.5, 0.5, 0.5], z: 0 }], targets: ['crate'], powerUps: [timed('giant', 0, 0)] }))).toThrow(/wider than its widest hole, 3\.0 m/);
  });
});

describe('Shield', () => {
  test('stops one bomb and is used up, so the next one Shrinks the hole', () => {
    const simulation = start(openLevel([], { powerUps: [shield(0, -3)], obstacles: [bomb(0, -7), bomb(0, -11)] }));
    drag(simulation, 0, -3, 1);
    wait(simulation, 0.8);
    expect([...effectsOf(simulation)]).toEqual([['shield', null]]);

    drag(simulation, 0, -4, 1);
    wait(simulation, 0.8);
    expect(simulation.state).toMatchObject({ effects: [], shrinkLeft: 0, hole: { radius: 1 } });
    expect(simulation.state.objects.filter(({ spec, phase }) => spec.pickup?.type === 'bomb' && phase === 'swallowed')).toHaveLength(1);

    drag(simulation, 0, -4, 1);
    wait(simulation, 0.8);
    expect(simulation.state.shrinkLeft).toBeGreaterThan(1);
  });

  test('two bombs at once are one too many, and two Shields are only one', () => {
    const pair = [{ ...bomb(-0.4, -7), size: 0.6 }, { ...bomb(0.4, -7), size: 0.6 }] as Obstacle[];
    const simulation = start(openLevel([], { powerUps: [shield(0, -3), shield(0, -4.5)], obstacles: pair }));
    drag(simulation, 0, -7, 2);
    wait(simulation, 1);

    expect(simulation.state.effects).toEqual([]);
    expect(simulation.state.shrinkLeft).toBeGreaterThan(1);
  });

  test('protects from nothing else', () => {
    const anvil: ObjectSpec = { kind: 'anvil', shape: 'box', size: [0.8, 0.8, 0.8], x: 0, z: -6 };
    const heavy: Obstacle = { type: 'heavy', kind: 'anvil', speed: 0.5, seconds: 5 };
    const simulation = start(openLevel([anvil], { powerUps: [shield(0, -3)], obstacles: [heavy] }));
    drag(simulation, 0, -6, 2);
    wait(simulation, 1);
    expect(simulation.state.load.speed).toBe(0.5);
    // Such as a hot pan, which is a Mechanic.
    simulation.shrink(0.5, 2);
    expect(simulation.state.shrinkLeft).toBe(2);
    expect(effectsOf(simulation).has('shield')).toBe(true);
  });
});

describe('Radar', () => {
  const objects: readonly ObjectSpec[] = [
    { ...CUBE, kind: 'hen', x: 3, z: 0 },
    { ...CUBE, kind: 'cow', x: -16, z: 14 },
    { ...CUBE, kind: 'cow', x: 0, z: -7 },
    { ...CUBE, x: 2, z: 2 },
    { ...CUBE, kind: 'hen', x: 12, z: 12 },
  ];
  const places = (level: Parameters<typeof openLevel>[1]) => {
    const simulation = start(openLevel([], { objects, targets: ['cow', 'hen'], ...level }));
    return { simulation, find: () => findRadarTargets(simulation.state).map(({ spec: { kind, x } }) => [kind, x]) };
  };

  test('points to the nearest Targets that are left, however far away they are', () => {
    const { simulation, find } = places({});
    expect(find()).toEqual([['hen', 3], ['cow', 0], ['hen', 12]]);

    drag(simulation, 3, 0, 1);
    wait(simulation, 1);
    expect(find()).toEqual([['cow', 0], ['hen', 12], ['cow', -16]]);
  });

  test('with Sorting, it points only to Targets whose turn it is', () => {
    const { simulation, find } = places({ specialRules: [{ type: 'sorting', penalty: 3 }] });
    expect(find()).toEqual([['cow', 0], ['cow', -16]]);

    drag(simulation, 0, -7, 2);
    wait(simulation, 1);
    drag(simulation, -16, 21, 4);
    wait(simulation, 1);
    expect(simulation.state.next).toBe('hen');
    expect(find()).toEqual([['hen', 3], ['hen', 12]]);
  });
});

test.each<PowerUpType>(['magnet', 'freeze', 'giant', 'shield', 'radar'])('the Bot proves a Level exactly as it would be without %s', (type) => {
  const level = openLevel([], { objects: [{ ...CUBE, z: -9 }, { ...CUBE, x: 6 }], targets: ['crate'], timeLimit: 30 });
  // Right on its way.
  const powerUps = [0, -4].map((z) => (type === 'shield' ? shield(0, z) : timed(type, 0, z)));

  expect(runBot(physics, { ...level, powerUps }, 5)).toEqual(runBot(physics, level, 5));
});

test('a bomb and a Power-up have no mass to fill the meter with', () => {
  const simulation = start(openLevel([{ ...CUBE, z: -9 }], { powerUps: [timed('radar', 0, -3)], obstacles: [bomb(0, 3)], tierMass: [CUBE_MASS * 2] }));
  drag(simulation, 0, 3, 1);
  wait(simulation, 4);
  drag(simulation, 0, -6, 2);
  wait(simulation, 1);

  expect(swallowed(simulation)).toBe(2);
  expect(simulation.state.meter).toBe(0);
});
