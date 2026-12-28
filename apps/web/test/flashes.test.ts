import type { BellState } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { markStrength } from '../src/play/crowd-ways.ts';
import { glowOf } from '../src/play/heat.ts';
import { rimGlow } from '../src/play/hole.ts';
import { FEELINGS, Mood } from '../src/play/mood.ts';
import { sparkSize } from '../src/play/pickups.ts';
import { arrowsOf } from '../src/play/tide.ts';

const MOST = 3;
const FRAME = 1 / 60;

/**
 * The most flashes in any one second: how often something becomes brighter and then darker again, each by a tenth of
 * its whole range. It is how WCAG 2.2 counts them, whatever the size and the colour.
 */
function countFlashes(brightness: (time: number) => number, seconds = 12): number {
  const turns: number[] = [];
  let [low, high, rising] = [Infinity, -Infinity, true];
  for (let time = 0; time < seconds; time += FRAME) {
    const now = brightness(time);
    low = Math.min(low, now);
    high = Math.max(high, now);
    if (rising ? now < high - 0.1 : now > low + 0.1) {
      turns.push(time);
      [low, high, rising] = [now, now, !rising];
    }
  }
  return Math.max(0, ...turns.map((from) => Math.floor(turns.filter((time) => time >= from && time < from + 1).length / 2)));
}

test('flashes are counted', () => {
  expect(countFlashes((time) => Math.sin(time * 10 * Math.PI))).toBe(5);
  expect(countFlashes(() => 1)).toBe(0);
});

const bell = (time: number) => ({ warning: 20 - time, isOut: false }) as BellState;

describe('nothing flashes more than three times a second, with reduced motion or without', () => {
  test.each([
    ['the way of a crowd', (time: number, still: boolean) => markStrength(bell(time), still)],
    ['something heating up', (time: number, still: boolean) => glowOf({ phase: 'warning', left: 20 - time, share: 1 }, still)],
    ['the arrows of the tide', (time: number, still: boolean) => arrowsOf({ strength: 1, turning: 1 }, time, still).next],
  ])('%s', (_, brightness) => {
    expect(countFlashes((time) => brightness(time, false))).toBeLessThanOrEqual(MOST);
    expect(countFlashes((time) => brightness(time, true))).toBe(0);
  });

  test('the spark of a bomb', () => {
    expect(countFlashes(sparkSize)).toBeLessThanOrEqual(MOST);
  });

  test('the rim, however quickly things are swallowed', () => {
    for (let every = FRAME; every < 2; every += FRAME) expect(countFlashes((time) => rimGlow(time % every)), `every ${every.toFixed(2)} s`).toBeLessThanOrEqual(MOST);
    expect(rimGlow(Infinity)).toBe(0);
    expect(rimGlow(0)).toBe(1);
  });

  test.each(FEELINGS)('the crust of Nosh, however often it feels %s', (feeling) => {
    for (let every = 6; every < 90; every += 1) {
      const mood = new Mood(false);
      let frame = 0;
      expect(
        countFlashes(() => {
          if (frame % every === 0) mood.feel(feeling);
          frame += 1;
          const { glow, pale } = mood.advance(FRAME);
          return glow - pale;
        }),
        `every ${every} frames`,
      ).toBeLessThanOrEqual(MOST);
    }
  });
});
