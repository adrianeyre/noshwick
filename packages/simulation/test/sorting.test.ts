import { describe, expect, test } from 'vitest';
import { findRouteProblems, proveLevel, type LevelSpec, type MechanicSettings, type ObjectSpec, type Obstacle } from '../src/index.ts';
import { Objectives } from '../src/objectives.ts';
import { CUBE, CUBE_MASS, drag, openLevel, physics, start, swallowed, wait } from './play.ts';

const COW: ObjectSpec = { ...CUBE, kind: 'cow', x: 0, z: -5 };
const HEN: ObjectSpec = { ...CUBE, kind: 'hen', x: 0, z: 5 };
const PIG: ObjectSpec = { ...CUBE, kind: 'pig', x: 8, z: 0 };

function sorted(objects: readonly ObjectSpec[], level: Partial<LevelSpec> = {}): LevelSpec {
  return openLevel([], { objects, targets: ['cow', 'hen', 'pig'], specialRules: [{ type: 'sorting', penalty: 3 }], ...level });
}

describe('in the right order', () => {
  test('Targets count as usual, and the next one is always known', () => {
    const simulation = start(sorted([COW, HEN, PIG, { ...COW, z: -8 }]));
    expect(simulation.state.next).toBe('cow');
    drag(simulation, 0, -5, 1.5);
    wait(simulation, 1);
    // Every cow comes before the first hen.
    expect(simulation.state.next).toBe('cow');
    drag(simulation, 0, -3, 1);
    wait(simulation, 1);
    expect(simulation.state.next).toBe('hen');
    drag(simulation, 0, 13, 3);
    wait(simulation, 1);
    expect(simulation.state.next).toBe('pig');
    drag(simulation, 8, -5, 2);
    wait(simulation, 1);

    expect(simulation.state).toMatchObject({ result: 'cleared', next: null, mistakes: 0 });
  });

  test('Targets that go in together count in their right order', () => {
    // The hen is first in the list of objects, and both fall in the same step.
    const pair = [{ ...HEN, x: 0.35, z: -5, size: [0.5, 0.5, 0.5] }, { ...COW, x: -0.35, size: [0.5, 0.5, 0.5] }] as const;
    const simulation = start(sorted([...pair, PIG]));
    drag(simulation, 0, -5, 1);
    wait(simulation, 1);

    expect(swallowed(simulation)).toBe(2);
    expect(simulation.state).toMatchObject({ next: 'pig', mistakes: 0 });
  });

  test('without the rule, Targets have no order', () => {
    const simulation = start(sorted([COW, HEN, PIG], { specialRules: [] }));
    expect(simulation.state.next).toBeNull();
    drag(simulation, 0, 5, 1.5);
    wait(simulation, 1);
    expect(simulation.state.targets[1]).toEqual({ kind: 'hen', total: 1, remaining: 0 });
  });
});

describe('out of order', () => {
  test('a Target costs time, counts for nothing and comes back where it was', () => {
    const simulation = start(sorted([COW, HEN, PIG], { tierMass: [10] }));
    drag(simulation, 0, 5, 1.5);
    wait(simulation, 1);
    const { timeLeft, ...state } = simulation.state;
    expect(state).toMatchObject({ mistakes: 1, next: 'cow', meter: 0, score: 0, combo: { count: 0 } });
    expect(state.objects[1]).toMatchObject({ phase: 'swallowed', returns: true });
    expect(timeLeft).toBeCloseTo(90 - 2.5 - 3, 1);

    drag(simulation, 0, -8, 2);
    wait(simulation, 0.5);
    expect(simulation.state.objects[1]).toMatchObject({ phase: 'standing', returns: false });
    // The hole had left by the time that it came back, or it would be beside its place.
    const [x, y, z] = simulation.state.objects[1]!.position;
    expect(y).toBeCloseTo(0.55, 1);
    expect(Math.hypot(x, z - 5)).toBeLessThan(5);
    expect(simulation.state.targets[1]).toEqual({ kind: 'hen', total: 1, remaining: 1 });
  });

  test('it comes back clear of a hole that waits there, so one mistake is not made twice', () => {
    const simulation = start(sorted([COW, HEN, PIG]));
    drag(simulation, 0, 5, 1.5);
    wait(simulation, 8);

    expect(simulation.state.mistakes).toBe(1);
    const { objects, hole } = simulation.state;
    expect(objects[1]!.phase).toBe('standing');
    expect(Math.hypot(objects[1]!.position[0] - hole.x, objects[1]!.position[2] - hole.z)).toBeGreaterThan(hole.radius + 1);
  });

  test('it never comes back inside something, or on the other side of a wall', () => {
    const wall: Obstacle = { type: 'wall', x: 0, z: 7, length: 40, turn: 0, look: 'stone' };
    const crowd = [-3, 3].flatMap((x) => [2, 5].map((z) => ({ ...CUBE, x, z })));
    const simulation = start(sorted([COW, HEN, PIG, ...crowd], { obstacles: [wall] }));
    drag(simulation, 0, 5, 1.5);
    wait(simulation, 5);

    const { objects } = simulation.state;
    const [x, y, z] = objects[1]!.position;
    expect(objects[1]!.phase).toBe('standing');
    expect(y).toBeCloseTo(0.55, 1);
    expect(z).toBeLessThan(6.8 - 0.5);
    for (const { position } of objects.slice(3)) expect(Math.hypot(position[0] - x, position[2] - z)).toBeGreaterThan(1.05);
  });

  test('after any number of mistakes, the Level can still be cleared', () => {
    const simulation = start(sorted([COW, HEN, PIG]));
    // The pig and then the hen first, from wherever they are by then.
    const goTo = (index: number) => {
      const { hole, objects } = simulation.state;
      const [x, , z] = objects[index]!.position;
      drag(simulation, x - hole.x, z - hole.z, 2);
      wait(simulation, 1);
    };
    for (const index of [2, 1, 2, 1, 2]) {
      goTo(index);
      wait(simulation, 1.5);
      expect(simulation.state.objects[index]!.phase).toBe('standing');
    }
    expect(simulation.state).toMatchObject({ mistakes: 5, result: 'playing', next: 'cow' });

    for (const index of [0, 1, 2]) goTo(index);
    expect(simulation.state).toMatchObject({ mistakes: 5, result: 'cleared' });
  });

  test('a key that is out of turn does not open its gate', () => {
    const gate: Obstacle = { type: 'gate', x: 0, z: -10, length: 40, turn: 0, key: 'hen' };
    const simulation = start(sorted([COW, HEN, PIG], { obstacles: [gate] }));
    drag(simulation, 0, 5, 1.5);
    wait(simulation, 1);
    expect(simulation.state.gates[0]!.isOpen).toBe(false);
  });

  test('a vehicle comes back to its route and drives on', () => {
    const route: MechanicSettings = { type: 'traffic', route: [[-10, 10], [10, 10], [10, 16], [-10, 16]], corner: 4, vehicles: ['hen'], speed: 3, gap: 1.5 };
    const car: ObjectSpec = { kind: 'hen', shape: 'box', size: [0.9, 0.7, 1.4], x: 0, z: 10, turn: 90 };
    const simulation = start(sorted([COW, car, PIG], { mechanics: [route] }));
    drag(simulation, 7, 10, 1.7);
    wait(simulation, 1.2);
    expect(simulation.state.mistakes).toBe(1);
    drag(simulation, 0, -10, 2);
    wait(simulation, 1);
    const [fromX, , fromZ] = simulation.state.objects[1]!.position;
    wait(simulation, 1);
    const [x, , z] = simulation.state.objects[1]!.position;
    expect(Math.hypot(x - fromX, z - fromZ)).toBeGreaterThan(1.5);
  });

  test('a mistake alone never ends the Level', () => {
    const objectives = new Objectives(5, ['cow', 'hen'], ['cow', 'hen'], 3);
    for (let mistake = 0; mistake < 4; mistake += 1) objectives.penalise();
    objectives.endStep(false);

    expect(objectives).toMatchObject({ result: 'playing', timeLeft: 1 });
  });
});

describe('the Level checks', () => {
  test('mass that comes only from a later Target does not help with an earlier one', () => {
    const big: ObjectSpec = { ...COW, size: [1.7, 1.7, 1.7] };
    const impossible = sorted([big, HEN, PIG], { tierMass: [CUBE_MASS] });

    expect(findRouteProblems(impossible).map(({ path }) => path)).toEqual([['tierMass', 0], ['targets', 0], ['targets', 1], ['targets', 2]]);
    expect(findRouteProblems(sorted([big, HEN, PIG, { ...CUBE, x: -8 }], { tierMass: [CUBE_MASS] }))).toEqual([]);
  });
});

const ring = (kind: string, away: number) =>
  Array.from({ length: 5 }, (_, index) => ({ ...CUBE, kind, x: Math.cos(index * 1.2566) * away, z: Math.sin(index * 1.2566) * away }));

test('the Bot clears a Level with Sorting, without mistakes in the way', () => {
  // Every Target that is out of turn stands between the hole and the next one.
  const level = sorted([...ring('pig', 4), ...ring('hen', 8), ...ring('cow', 12)], { timeLimit: 90 });

  const { passed, runs } = proveLevel(physics, level, 1);
  expect(passed).toBe(true);
  expect(runs.every(({ stars }) => stars === 3)).toBe(true);
}, 30_000);
