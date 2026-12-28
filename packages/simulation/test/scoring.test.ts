import { expect, test } from 'vitest';
import { COMBO_SECONDS, MOST_MULTIPLIER, Scoring } from '../src/scoring.ts';
import { CUBE, CUBE_MASS, drag, openLevel, start, wait } from './play.ts';

const COMBO_TICKS = COMBO_SECONDS * 60;

/** Swallows a mass of 1 after each gap, given in steps, and lists the points that each one earned. */
function pointsAfter(gaps: readonly number[]): number[] {
  const scoring = new Scoring();
  return gaps.map((gap) => {
    for (let tick = 0; tick < gap; tick += 1) scoring.startStep();
    const before = scoring.score;
    scoring.countSwallowed(1);
    return scoring.score - before;
  });
}

function pointsFor(mass: number): number {
  const scoring = new Scoring();
  scoring.countSwallowed(mass);
  return scoring.score;
}

test('a swallow scores by its mass, and even a tiny one scores something', () => {
  expect(pointsFor(2)).toBe(2 * pointsFor(1));
  expect(pointsFor(0.0001)).toBe(1);
});

test('quick swallows raise the multiplier up to its limit', () => {
  const points = pointsAfter(Array.from({ length: 8 }, () => 30));

  expect(points.map((each) => each / points[0]!)).toEqual([1, 2, 3, 4, 5, 5, 5, 5]);
  expect(MOST_MULTIPLIER).toBe(5);
});

test('swallows in the same step belong to one Combo', () => {
  expect(pointsAfter([1, 0, 0])).toEqual([100, 200, 300]);
});

test('the multiplier resets once the Combo time has passed', () => {
  expect(pointsAfter([1, COMBO_TICKS, COMBO_TICKS])).toEqual([100, 200, 300]);
  expect(pointsAfter([1, 30, COMBO_TICKS + 1, 30])).toEqual([100, 200, 100, 200]);
});

test('the current Combo can be shown and heard', () => {
  const scoring = new Scoring();
  expect(scoring.combo).toEqual({ count: 0, multiplier: 1, left: 0 });

  for (let index = 0; index < 7; index += 1) scoring.countSwallowed(1);
  expect(scoring.combo).toEqual({ count: 7, multiplier: 5, left: 1 });

  for (let tick = 0; tick < COMBO_TICKS / 2; tick += 1) scoring.startStep();
  expect(scoring.combo).toEqual({ count: 7, multiplier: 5, left: 0.5 });

  for (let tick = 0; tick <= COMBO_TICKS / 2; tick += 1) scoring.startStep();
  expect(scoring.combo).toEqual({ count: 0, multiplier: 1, left: 0 });
});

/** Swallows two cubes in eight seconds, with a pause between them that can break the Combo. */
function playWithPause(pause: number) {
  const simulation = start(openLevel([CUBE, { ...CUBE, z: -8 }], { tierMass: [CUBE_MASS * 1.5, 9], timeLimit: 10 }));
  let best = 0;
  const note = () => {
    best = Math.max(best, simulation.state.combo.multiplier);
  };
  drag(simulation, 0, -5, 1, note);
  wait(simulation, pause, note);
  drag(simulation, 0, -3, 1, note);
  wait(simulation, 6 - pause, note);
  return { best, state: simulation.state };
}

test('Combos change the Score, and nothing else', () => {
  const quick = playWithPause(0);
  const slow = playWithPause(3);

  expect([quick.best, slow.best]).toEqual([2, 1]);
  expect(quick.state.score).toBeGreaterThan(slow.state.score);
  const { tier, meter, timeLeft, stars, result } = slow.state;
  expect(quick.state).toMatchObject({ tier, meter, timeLeft, stars, result });
});
