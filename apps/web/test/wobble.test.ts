import { describe, expect, test } from 'vitest';
import { lean, nextTilt, nextWobble, overhang, rustleAt, stillLean } from '../src/play/wobble.ts';
import { box } from './scene.ts';

const HOLE = { x: 0, z: 0, radius: 1 };
const FRAME = 1 / 60;

describe('how far the opening reaches under an object', () => {
  test('it grows from nothing at the rim', () => {
    expect(overhang(box([1, 1, 1], 1.6, 0), HOLE)).toBe(0);
    expect(overhang(box([1, 1, 1], 1.3, 0), HOLE)).toBeCloseTo(0.4);
    expect(overhang(box([1, 1, 1], 0.9, 0), HOLE)).toBe(1);
  });

  test('it follows the sides of a long object, not the distance to its middle', () => {
    expect(overhang(box([6, 0.4, 0.4], 3.5, 0), HOLE)).toBe(1);
    expect(overhang(box([6, 0.4, 0.4], 0, 1.5), HOLE)).toBe(0);
  });
});

describe('a wobble', () => {
  const atRim = box([1, 1, 1], 1.1, 0);

  test('starts when the moving rim gets under an object, and not from afar', () => {
    expect(nextWobble(0, atRim, HOLE, 5, FRAME)).toBeGreaterThan(0.5);
    expect(nextWobble(0, box([1, 1, 1], 3, 0), HOLE, 5, FRAME)).toBe(0);
  });

  test('dies away once the hole stops', () => {
    let wobble = 1;
    for (let frame = 0; frame < 120; frame += 1) wobble = nextWobble(wobble, atRim, HOLE, 0, FRAME);

    expect(wobble).toBe(0);
  });

  test('gives way quickly to the fall', () => {
    const falling = box([1, 1, 1], 0.5, 0, 'falling');

    expect(nextWobble(1, falling, HOLE, 5, 0.2)).toBeLessThan(0.1);
  });

  test('leans large objects less', () => {
    const time = 0.05;

    expect(lean(1, atRim, HOLE, time)).toBeGreaterThan(0.05);
    expect(lean(1, box([4, 8, 4], 2.8, 0), HOLE, time)).toBeLessThan(0.03);
  });
});

const during = (turn: number) => Array.from({ length: 600 }, (_, frame) => rustleAt(frame / 60, turn));

const first = (turn: number) => during(turn).findIndex((strength) => strength > 0.3);

describe('a rustle', () => {
  test('comes and goes, so that it is noticed without the furniture shaking all the time', () => {
    const moving = during(3).filter((strength) => strength > 0.05).length / 600;

    expect(moving).toBeGreaterThan(0.1);
    expect(moving).toBeLessThan(0.35);
    expect(Math.max(...during(3))).toBeLessThan(1);
  });

  test('is at a different time for each piece of furniture', () => {
    expect(first(1)).not.toBe(first(2));
  });
});

const settle = (from: number, object: ReturnType<typeof box>) => {
  let tilt = from;
  for (let frame = 0; frame < 120; frame += 1) tilt = nextTilt(tilt, object, HOLE, FRAME);
  return tilt;
};

describe('without a wobble, for players who prefer less motion', () => {
  test('something that the hole reaches under leans towards it, and holds still', () => {
    const atRim = box([1, 1, 1], 1.1, 0);
    const tilt = settle(0, atRim);
    expect(tilt).toBeCloseTo(overhang(atRim, HOLE), 2);
    // `lean` is away from the hole when it is more than nothing.
    expect(stillLean(tilt, atRim, HOLE)).toBeLessThan(-0.03);
    expect(nextTilt(tilt, atRim, HOLE, FRAME)).toBeCloseTo(tilt, 3);
  });

  test('it stands up again once the hole has gone, and stays put before', () => {
    expect(settle(1, box([1, 1, 1], 4, 0))).toBe(0);
  });
});
