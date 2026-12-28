import { afterEach, describe, expect, test } from 'vitest';
import { Endless, EndlessBot, Runner, timeForWave, timeToStart, type LevelSpec, type SimulationState } from '../src/index.ts';
import { halfExtent } from '../src/objects.ts';
import { CUBE, openLevel, physics } from './play.ts';

const runs: Endless[] = [];
afterEach(() => runs.splice(0).forEach((run) => run.free()));

/** A Level that is cleared by going 5 m north, with something else to swallow that isn't a Target. */
const LEVEL = openLevel([CUBE, { ...CUBE, kind: 'barrel', x: 6, z: 0 }, { ...CUBE, kind: 'barrel', x: -8, z: -8 }], { targets: ['crate'], timeLimit: 60, tierMass: [1.2] });

function open(level: LevelSpec = LEVEL, startTime?: number): Endless {
  const run = new Endless(physics, level, 1, startTime);
  runs.push(run);
  return run;
}

/** Steers north until the Wave is cleared, and returns the moments just before and just after. */
function clearWave(run: Endless): readonly [before: SimulationState, after: SimulationState] {
  const bot = new EndlessBot(LEVEL, 1);
  const { wave } = run.state.endless!;
  for (;;) {
    const before = run.state;
    run.step(bot.steer(before));
    if (run.state.endless!.wave > wave) return [before, run.state];
    if (run.state.result !== 'playing') throw new Error('The run ended first');
  }
}

/** Every moment of a refill, up to the first one after it. */
function refill(run: Endless): SimulationState[] {
  const moments = [run.state];
  while (run.state.endless!.refill) {
    run.step({ x: 0.1, z: 0 });
    moments.push(run.state);
  }
  return moments;
}

/** How high the top of something is above the ground. */
const heightOf = ({ position, rotation, spec }: SimulationState['objects'][number]) => position[1] + halfExtent(spec, rotation, 1);

describe('the time that a Wave adds', () => {
  test('is less for each Wave than for the one before, and never nothing', () => {
    const added = Array.from({ length: 200 }, (_, index) => timeForWave(LEVEL, index + 1));

    expect(added.every((seconds, index) => seconds > 0 && (index === 0 || seconds < added[index - 1]!))).toBe(true);
    expect(added[0]).toBe(36);
    expect(added[4]).toBe(18);
  });
});

describe('clearing a Wave', () => {
  test('adds its time, stops the timer while the World refills, and goes on', () => {
    const run = open();
    expect(run.state.timeLeft).toBeCloseTo(timeToStart(LEVEL));
    expect(run.state.endless).toEqual({ wave: 1, refill: null });
    const [before, after] = clearWave(run);

    expect(after.endless).toMatchObject({ wave: 2, refill: { added: timeForWave(LEVEL, 1), share: 0 } });
    // The step that clears it still takes its time.
    expect(after.timeLeft).toBeCloseTo(before.timeLeft! - 1 / 60 + timeForWave(LEVEL, 1));
    const moments = refill(run);
    expect(moments.length).toBeGreaterThan(60);
    for (const { timeLeft, result } of moments) {
      expect(timeLeft).toBeCloseTo(after.timeLeft!);
      expect(result).toBe('playing');
    }
    // The timer doesn't wait for a drag this time.
    run.step();
    expect(run.state.timeLeft).toBeCloseTo(after.timeLeft! - 1 / 60);

    clearWave(run);
    expect(run.state.endless).toMatchObject({ wave: 3, refill: { added: timeForWave(LEVEL, 2) } });
  });

  test('refills the World and returns the hole to its starting size, but keeps the Score', () => {
    const run = open();
    const [, cleared] = clearWave(run);
    expect(cleared.tier).toBe(2);
    expect(cleared.score).toBeGreaterThan(0);
    const last = refill(run).at(-1)!;

    expect(last.objects.every(({ phase }) => phase === 'standing')).toBe(true);
    expect(last.targets).toEqual([{ kind: 'crate', total: 1, remaining: 1 }]);
    expect(last).toMatchObject({ tier: 1, meter: 0, score: cleared.score });
    expect(last.hole.radius).toBe(1);
    clearWave(run);
    expect(run.state.score).toBeGreaterThan(cleared.score);
  });

  test('has everything sink out of sight and rise again, without a jump and never over the hole', () => {
    const run = open();
    clearWave(run);
    const moments = refill(run);

    moments.slice(1).forEach((moment, index) => {
      const before = moments[index]!;
      moment.objects.forEach((object, place) => {
        const was = before.objects[place]!;
        const [now, then] = [heightOf(object), heightOf(was)];
        // Whatever changes place or comes back does so below the ground.
        const isSame = object.phase === was.phase && Math.abs(object.position[0] - was.position[0]) + Math.abs(object.position[2] - was.position[2]) < 0.01;
        if (!isSame) expect([now <= 0, was.phase === 'swallowed' || then <= 0]).toEqual([true, true]);
        else expect(Math.abs(now - then)).toBeLessThan(0.12);
      });
      // The hole glides, and is at rest before anything rises.
      expect(Math.abs(moment.hole.x - before.hole.x) + Math.abs(moment.hole.z - before.hole.z)).toBeLessThan(0.5);
    });
    for (const { position, spec: { size } } of moments.at(-1)!.objects) {
      const { hole } = moments.at(-1)!;
      expect(Math.hypot(position[0] - hole.x, position[2] - hole.z)).toBeGreaterThan(hole.radius + size[0] / 2);
    }
  });

  test('ignores drags meanwhile, and the hole then stays where it is until it is dragged', () => {
    const run = open();
    clearWave(run);
    const { hole, aim } = refill(run).at(-1)!;
    expect({ x: aim.x, z: aim.z }).toEqual({ x: hole.x, z: hole.z });
    for (let step = 0; step < 30; step += 1) run.step();
    expect(run.state.hole).toEqual(hole);
  });
});

test('the hole goes to clear ground beside a wall, never through it', () => {
  // The Target is in a corridor full of crates, beside a wall with nothing behind it.
  const row = Array.from({ length: 5 }, (_, index) => ({ ...CUBE, x: 0, z: -5 - index * 2.4 }));
  const run = open({ ...LEVEL, objects: row, obstacles: [{ type: 'wall', x: 2.2, z: -9, length: 30, turn: 90, look: 'stone' }] });
  const bot = new EndlessBot(LEVEL, 1);
  while (run.state.endless!.wave === 1 && run.state.result === 'playing') run.step(bot.steer(run.state));
  const { hole } = refill(run).at(-1)!;

  expect(hole.x).toBeLessThan(2.2 - 0.2 - 1 + 0.01);
  for (const { x, z } of row) expect(Math.max(Math.abs(hole.x - x), Math.abs(hole.z - z))).toBeGreaterThan(1.1);
});

test('the run ends when the clock reaches zero, and then nothing moves', () => {
  const run = open(LEVEL, 1);
  run.step({ x: 0.1, z: 0 });
  for (let step = 0; step < 100; step += 1) run.step();

  expect(run.state).toMatchObject({ result: 'failed', timeLeft: 0, stars: 0, endless: { wave: 1, refill: null } });
  const { state } = run;
  run.step({ x: 1, z: 0 });
  expect(run.state).toBe(state);
});

test('the timer waits for the first drag', () => {
  const run = open();
  for (let step = 0; step < 60; step += 1) run.step();
  expect(run.state.timeLeft).toBeCloseTo(timeToStart(LEVEL));
});

/** The Score of a run after three Waves. */
function playAt(frame: number): number {
  const run = open();
  const runner = new Runner(run, new EndlessBot(LEVEL, 3));
  while (run.state.endless!.wave < 4) runner.advance(frame);
  while (run.state.endless!.refill) runner.advance(frame);
  return run.state.score;
}

test('a run repeats exactly, at any frame rate', () => {
  expect(playAt(1 / 60)).toBe(playAt(1 / 30));
});
