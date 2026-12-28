import { describe, expect, test } from 'vitest';
import type { LevelSpec } from '../src/index.ts';
import { Growth, tierRadius } from '../src/growth.ts';
import { CUBE, CUBE_MASS, drag, openLevel, start, wait } from './play.ts';

describe('Tiers', () => {
  test('swallowed mass fills the meter, and a full meter widens the hole by 35%', () => {
    const simulation = start(openLevel([CUBE, { ...CUBE, z: -9 }], { tierMass: [2, 5] }));

    drag(simulation, 0, -5, 2);
    wait(simulation, 1);
    expect(simulation.state).toMatchObject({ tier: 1, tiers: 3 });
    expect(simulation.state.meter).toBeCloseTo(CUBE_MASS / 2, 5);
    expect(simulation.state.hole.radius).toBe(1);

    drag(simulation, 0, -4, 2);
    wait(simulation, 2);
    expect(simulation.state.tier).toBe(2);
    // What didn't fit in the first meter counts towards the next.
    expect(simulation.state.meter).toBeCloseTo((2 * CUBE_MASS - 2) / 5, 5);
    expect(simulation.state.hole.radius).toBe(1.35);
  });

  test('exactly enough mass moves up one Tier and leaves the meter empty', () => {
    const growth = new Growth([2, 2]);
    growth.add(1);
    expect(growth).toMatchObject({ tier: 1, meter: 0.5 });
    growth.add(1);
    expect(growth).toMatchObject({ tier: 2, meter: 0 });
  });

  test('a Level can have six Tiers, and the sixth is about 4.5 times as wide as the first', () => {
    const growth = new Growth([1, 1, 1, 1, 1]);
    for (let tier = 2; tier <= 6; tier += 1) {
      growth.add(1);
      expect(growth.tier).toBe(tier);
    }
    growth.add(100);
    for (let tick = 0; tick < 120; tick += 1) growth.tick();

    expect(growth).toMatchObject({ tier: 6, tiers: 6, meter: 1, radius: tierRadius(6) });
    expect(tierRadius(6)).toBeCloseTo(4.48, 2);
  });

  test('the hole widens smoothly', () => {
    const growth = new Growth([1]);
    growth.add(1);
    let before = growth.radius;
    for (let tick = 0; tick < 60; tick += 1) {
      growth.tick();
      expect(growth.radius).toBeGreaterThanOrEqual(before);
      expect(growth.radius - before).toBeLessThan(0.1);
      before = growth.radius;
    }
    expect(growth.radius).toBe(1.35);
  });
});

/** A simulation at its second Tier of three. */
function grown() {
  const simulation = start(openLevel([CUBE, { ...CUBE, z: -9 }], { tierMass: [1, CUBE_MASS] }));
  drag(simulation, 0, -5, 2);
  wait(simulation, 2);
  expect(simulation.state.tier).toBe(2);
  return simulation;
}

describe('Shrink', () => {
  test('the hole returns to its Tier when the effect ends, with all its mass', () => {
    const simulation = grown();
    const { meter } = simulation.state;

    simulation.shrink(0.6, 3);
    wait(simulation, 2.9);
    expect(simulation.state).toMatchObject({ tier: 2, meter });
    expect(simulation.state.hole.radius).toBeCloseTo(1.35 * 0.6, 5);
    expect(simulation.state.shrinkLeft).toBeCloseTo(0.1, 5);

    wait(simulation, 1.5);
    expect(simulation.state).toMatchObject({ tier: 2, meter, shrinkLeft: 0 });
    expect(simulation.state.hole.radius).toBe(1.35);
  });

  test('another hazard restarts the effect and does not stack', () => {
    const simulation = grown();

    simulation.shrink(0.6, 3);
    wait(simulation, 2);
    simulation.shrink(0.6, 3);
    expect(simulation.state.shrinkLeft).toBe(3);
    wait(simulation, 2.5);
    expect(simulation.state.hole.radius).toBeCloseTo(1.35 * 0.6, 5);

    wait(simulation, 1.5);
    expect(simulation.state.hole.radius).toBe(1.35);
  });

  test('a weaker hazard never cuts a stronger one short', () => {
    const growth = new Growth([]);
    growth.shrink(0.5, 3);
    growth.shrink(0.9, 1);
    for (let tick = 0; tick < 120; tick += 1) growth.tick();
    expect(growth.radius).toBe(0.5);
  });

  test('mass swallowed while Shrunk still counts, and the hole returns to its new Tier', () => {
    const simulation = grown();
    drag(simulation, 0, -4, 1);
    simulation.shrink(0.9, 3);
    wait(simulation, 1.5);
    expect(simulation.state).toMatchObject({ tier: 3, meter: 1 });
    expect(simulation.state.hole.radius).toBeCloseTo(tierRadius(3) * 0.9, 2);

    wait(simulation, 3);
    expect(simulation.state.hole.radius).toBe(tierRadius(3));
  });

  test.each([
    [0, 1],
    [1, 1],
    [1.5, 1],
    [NaN, 1],
    [0.5, 0],
    [0.5, Infinity],
  ])('a scale of %d for %d seconds is rejected', (scale, seconds) => {
    expect(() => new Growth([]).shrink(scale, seconds)).toThrow(RangeError);
  });
});

test.each<{ problem: string; level: Partial<LevelSpec>; message: RegExp }>([
  { problem: 'seven Tiers', level: { tierMass: [1, 1, 1, 1, 1, 1] }, message: /at most 6 Tiers, not 7/ },
  { problem: 'a Tier that needs no mass', level: { tierMass: [1, 0] }, message: /need some mass/ },
  { problem: 'less room than its widest hole', level: { width: 8, tierMass: [1, 1, 1, 1, 1] }, message: /wider than/ },
  { problem: 'no time', level: { timeLimit: 0 }, message: /time limit/ },
  { problem: 'no Targets', level: { targets: [] }, message: /at least one Target/ },
  { problem: 'a Target with no object', level: { targets: ['cow'] }, message: /No object is a "cow"/ },
  { problem: 'a repeated Target', level: { targets: ['crate', 'crate'], objects: [CUBE] }, message: /listed once/ },
  { problem: 'a flat object', level: { objects: [{ ...CUBE, size: [1, 0, 1] }], targets: ['crate'] }, message: /no length/ },
  { problem: 'an object outside', level: { objects: [{ ...CUBE, x: 19.5 }], targets: ['crate'] }, message: /edge/ },
  { problem: 'a buried object', level: { objects: [{ ...CUBE, raised: -1 }], targets: ['crate'] }, message: /below/ },
])('a Level with $problem is rejected', ({ level, message }) => {
  expect(() => start(openLevel([], level))).toThrow(message);
});
