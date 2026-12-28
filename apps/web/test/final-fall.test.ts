import { loadPhysics, parseLevel } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { findFinalFall, speedAt } from '../src/play/final-fall.ts';
import { Game } from '../src/play/game.ts';
import { Feeler, PATTERNS, type Touch } from '../src/touch.ts';
import { cubes, SILENT } from './scene.ts';
import city from '../../../packages/levels/worlds/city/1.json' with { type: 'json' };

const physics = await loadPhysics();
const FRAME = 1 / 60;

/** Lets the Bot clear a Level, and counts the frames that it took. */
function clear(level: object, still: boolean) {
  const game = new Game(physics, parseLevel(level), SILENT, { botSeed: 1 });
  let frames = 0;
  let focused = 0;
  let said = 0;
  while (game.state.result === 'playing' && frames < 60 * 200) {
    game.advance(FRAME, still);
    frames += 1;
    if (game.finalFall) focused += 1;
    if (game.getStatus().last) said += 1;
  }
  const { state } = game;
  const outcome = { result: state.result, stars: state.stars, score: state.score, timeLeft: state.timeLeft, tick: state.tick };
  game.free();
  return { frames, focused, said, outcome };
}

describe('the last Target', () => {
  test.each([['City Level 1', city], ['two cubes', cubes([[0, -3], [0, -8]])]])('of %s falls slowly, and the time left, the Stars and the Score stay the same', (_, level) => {
    const [usual, slow] = [clear(level, true), clear(level, false)];
    expect(usual.outcome.result).toBe('cleared');
    expect(slow.outcome).toEqual(usual.outcome);
    // It is brief, but long enough to see.
    const longer = (slow.frames - usual.frames) * FRAME;
    expect(longer).toBeGreaterThan(0.25);
    expect(longer).toBeLessThan(2);
    // Without the slow motion, the player is still told.
    expect(usual.said).toBeGreaterThan(5);
    expect(slow.focused).toBeGreaterThan(usual.focused);
  }, 120_000);

  test('is only the last once every other Target is gone or falling too', () => {
    const game = new Game(physics, parseLevel(cubes([[0, 0], [12, 12]])), SILENT);
    game.steering.drag(0.01, 0);
    for (let frame = 0; frame < 60; frame += 1) {
      game.advance(FRAME);
      expect(findFinalFall(game.state)).toBeNull();
    }
    expect(game.state.targets).toMatchObject([{ remaining: 1 }]);
    game.free();
  });

  test('play gets back to its speed by itself, without a jump', () => {
    expect(speedAt(0)).toBeLessThan(0.5);
    expect(speedAt(10)).toBe(1);
    for (let time = 0; time < 4; time += FRAME) expect(speedAt(time + FRAME) - speedAt(time)).toBeLessThan(0.06);
  });
});

function follow() {
  let now = 0;
  const felt: (readonly number[])[] = [];
  const feeler = new Feeler((pattern) => felt.push(pattern), () => now);
  return { felt, feel: feeler.feel, wait: (milliseconds: number) => (now += milliseconds) };
}

describe('vibration', () => {
  test('is different for swallows, new Tiers, bombs and clears', () => {
    expect(new Set(Object.values(PATTERNS).map(String)).size).toBe(4);
  });

  test('ticks for swallows, but not for each of many at once and never into a longer one', () => {
    const { felt, feel, wait } = follow();
    feel('swallow');
    wait(16);
    feel('swallow');
    expect(felt).toEqual([PATTERNS.swallow]);
    wait(100);
    feel('swallow');
    feel('bomb');
    wait(100);
    feel('swallow');
    expect(felt).toEqual([PATTERNS.swallow, PATTERNS.swallow, PATTERNS.bomb]);
    wait(200);
    feel('swallow');
    feel('clear');
    expect(felt.slice(3)).toEqual([PATTERNS.swallow, PATTERNS.clear]);
  });

  test('a clear is felt after the last swallow', () => {
    const felt: Touch[] = [];
    const game = new Game(physics, parseLevel(cubes([[0, 0]])), SILENT, { feel: (touch) => felt.push(touch) });
    game.steering.drag(0.01, 0);
    for (let frame = 0; frame < 180; frame += 1) game.advance(FRAME);
    expect(felt).toEqual(['swallow', 'clear']);
    game.free();
  });
});
