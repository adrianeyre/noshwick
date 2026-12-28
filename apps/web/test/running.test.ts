import type { ObjectState } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { bouncePose, nextBounce } from '../src/play/running.ts';

/** An animal that moved this many metres per second in the last step. */
const moving = (speed: number, phase: ObjectState['phase'] = 'standing') =>
  ({ phase, position: [0, 0.5, speed / 60], previous: { position: [0, 0.5, 0] } }) as unknown as ObjectState;

const after = (seconds: number, object: ObjectState, from = 0) => {
  let bounce = from;
  for (let time = 0; time < seconds; time += 1 / 60) bounce = nextBounce(bounce, object, 1 / 60);
  return bounce;
};

describe('the bounce of a running animal', () => {
  test('it starts as the animal runs, and stops as it stands or falls', () => {
    expect(after(1, moving(3))).toBeCloseTo(1, 2);
    expect(after(1, moving(0))).toBe(0);
    expect(after(1, moving(0), 1)).toBe(0);
    expect(after(1, moving(3, 'falling'), 1)).toBe(0);
  });

  test('it never goes below the ground, and leaves a standing animal alone', () => {
    const times = Array.from({ length: 100 }, (_, index) => index / 40);
    const heights = times.map((time) => bouncePose(1, 1.9, time).up);
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...heights)).toBeGreaterThan(0.1);
    expect(times.every((time) => bouncePose(0, 1.9, time).up === 0)).toBe(true);
  });
});
