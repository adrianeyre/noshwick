import { describe, expect, test } from 'vitest';
import type { LevelSpec, ObjectSpec } from '../src/index.ts';
import { Objectives } from '../src/objectives.ts';
import { CUBE, CUBE_MASS, drag, openLevel, start, wait } from './play.ts';

const COW: ObjectSpec = { ...CUBE, kind: 'cow' };
const COWS: Partial<LevelSpec> = { targets: ['cow'] };

/** Clears a Level with a time limit of some steps, in the given step. */
function clearIn(step: number, limit: number): Objectives {
  const objectives = new Objectives(limit / 60, ['cow'], ['cow']);
  for (let index = 1; index < step; index += 1) objectives.endStep(true);
  expect(objectives.result).toBe('playing');
  objectives.countSwallowed('cow');
  objectives.endStep(true);
  return objectives;
}

test('swallowing the last Target clears the Level and stops the timer', () => {
  const simulation = start(openLevel([COW, { ...COW, z: -9 }], COWS));

  drag(simulation, 0, -5, 2);
  wait(simulation, 1);
  expect(simulation.state).toMatchObject({ result: 'playing', stars: 0 });
  expect(simulation.state.targets).toEqual([{ kind: 'cow', total: 2, remaining: 1 }]);

  drag(simulation, 0, -4, 2);
  wait(simulation, 1);
  expect(simulation.state).toMatchObject({ result: 'cleared', stars: 3 });
  expect(simulation.state.targets).toEqual([{ kind: 'cow', total: 2, remaining: 0 }]);

  const { timeLeft } = simulation.state;
  expect(timeLeft).toBeGreaterThan(80);
  wait(simulation, 2);
  expect(simulation.state.timeLeft).toBe(timeLeft);
});

test('the Level fails when time runs out with Targets left', () => {
  const simulation = start(openLevel([COW], { ...COWS, timeLimit: 2 }));

  drag(simulation, 1, 0, 119 / 60);
  expect(simulation.state.result).toBe('playing');
  simulation.step();

  expect(simulation.state).toMatchObject({ result: 'failed', timeLeft: 0, stars: 0 });
  expect(simulation.state.targets).toEqual([{ kind: 'cow', total: 1, remaining: 1 }]);
});

test('an object that is not a Target adds mass but leaves the Target counts alone', () => {
  const simulation = start(openLevel([CUBE, { ...COW, z: 5 }], { ...COWS, tierMass: [10] }));

  drag(simulation, 0, -5, 2);
  wait(simulation, 1);

  expect(simulation.state.meter).toBeCloseTo(CUBE_MASS / 10, 5);
  expect(simulation.state.targets).toEqual([{ kind: 'cow', total: 1, remaining: 1 }]);
  expect(simulation.state.result).toBe('playing');
});

test('every kind of Target must be swallowed', () => {
  const objectives = new Objectives(10, ['cow', 'hen'], ['cow', 'hen', 'hen', 'tree']);
  const swallow = (kind: string) => {
    objectives.countSwallowed(kind);
    objectives.endStep(true);
    return objectives.result;
  };

  expect(['tree', 'hen', 'cow', 'hen'].map(swallow)).toEqual(['playing', 'playing', 'playing', 'cleared']);
});

test('the timer waits for the first drag', () => {
  const simulation = start(openLevel([]));
  wait(simulation, 2);
  expect(simulation.state.timeLeft).toBe(90);

  drag(simulation, 1, 0, 4);
  wait(simulation, 1);
  expect(simulation.state.timeLeft).toBe(85);
});

/** Goes straight to the only Target, then waits. */
function playFor(timeLimit: number) {
  const simulation = start(openLevel([COW], { ...COWS, timeLimit }));
  drag(simulation, 0, -5, 2);
  wait(simulation, 3);
  return simulation.state;
}

describe('Stars', () => {
  test.each([
    { left: 'exactly 40%', step: 3240, stars: 3 },
    { left: 'one step under 40%', step: 3241, stars: 2 },
    { left: 'exactly 20%', step: 4320, stars: 2 },
    { left: 'one step under 20%', step: 4321, stars: 1 },
    { left: 'one step', step: 5399, stars: 1 },
  ])('a clear in 90 seconds with $left of the time left earns $stars', ({ step, stars }) => {
    expect(clearIn(step, 5400)).toMatchObject({ result: 'cleared', stars });
  });

  test('swallowing the last Target on the step that time runs out clears the Level', () => {
    expect(clearIn(5400, 5400)).toMatchObject({ result: 'cleared', stars: 1, timeLeft: 0 });
  });

  test('the same is true of a whole simulation', () => {
    // Find the step on which the Target goes in, then allow exactly that long, and one step less.
    const { tick, result } = playFor(90);
    expect(result).toBe('cleared');

    expect(playFor(tick / 60)).toMatchObject({ result: 'cleared', stars: 1, timeLeft: 0 });
    expect(playFor((tick - 1) / 60)).toMatchObject({ result: 'failed', stars: 0, timeLeft: 0 });
  });
});

describe('Relaxed Mode', () => {
  test('a Level has no timer, never fails, and earns 1 Star however fast it is cleared', () => {
    const simulation = start(openLevel([COW], { ...COWS, timeLimit: 1 }), 1, { relaxed: true });
    expect(simulation.state.timeLeft).toBeNull();

    drag(simulation, 1, 0, 1);
    wait(simulation, 60);
    expect(simulation.state).toMatchObject({ result: 'playing', timeLeft: null, stars: 0 });

    const quick = start(openLevel([COW], COWS), 1, { relaxed: true });
    drag(quick, 0, -5, 2);
    wait(quick, 3);
    expect(quick.state).toMatchObject({ result: 'cleared', timeLeft: null, stars: 1 });
  });

  test('a Freeze is gone from the start, because it has nothing to stop, and other Power-ups stay', () => {
    const powerUps = [{ type: 'freeze', seconds: 5, size: 1, x: 5, z: 5 }, { type: 'magnet', seconds: 5, size: 1, x: -5, z: 5 }] as const;
    const pickups = (relaxed: boolean) =>
      start(openLevel([COW], { ...COWS, powerUps }), 1, { relaxed }).state.objects.flatMap(({ spec, phase }) => (phase === 'standing' ? (spec.pickup?.type ?? []) : []));

    expect(pickups(false)).toEqual(['freeze', 'magnet']);
    expect(pickups(true)).toEqual(['magnet']);

    // Going where it would have been changes nothing.
    const simulation = start(openLevel([COW], { ...COWS, powerUps }), 1, { relaxed: true });
    drag(simulation, 5, 5, 3);
    wait(simulation, 1);
    expect(simulation.state).toMatchObject({ effects: [], result: 'playing', score: 0 });
  });

  test('with Sorting, the order still counts but a mistake takes nothing away', () => {
    const objectives = new Objectives(null, ['cow', 'hen'], ['cow', 'hen'], 5);
    expect(objectives.isInTurn('hen')).toBe(false);
    objectives.penalise();
    objectives.endStep(true);
    expect(objectives).toMatchObject({ result: 'playing', timeLeft: null, next: 'cow' });
  });
});
