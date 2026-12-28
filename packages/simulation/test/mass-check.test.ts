import { describe, expect, test } from 'vitest';
import { findMassProblems, measureTiers, type LevelSpec, type ObjectSpec } from '../src/index.ts';
import { fits } from '../src/fit.ts';
import { tierRadius } from '../src/growth.ts';
import { CUBE, CUBE_MASS, drag, openLevel, start, swallowed, wait } from './play.ts';

/** Too wide for a hole at Tier 1, which is 2 m wide, but not at Tier 2, which is 2.7 m. */
const BIG_BOX: ObjectSpec = { kind: 'big box', shape: 'box', size: [1.7, 2, 1.7], x: 5, z: 0 };

const problemsOf = (level: LevelSpec) => findMassProblems(level).map(({ message }) => message);

describe('the mass check', () => {
  test('gives the mass needed and available at each Tier but the last', () => {
    const [first, second, ...rest] = measureTiers([CUBE, CUBE, BIG_BOX], [CUBE_MASS, 100]);

    expect(first).toEqual({ tier: 1, needed: CUBE_MASS, available: 2 * CUBE_MASS, enough: true });
    expect(second).toMatchObject({ tier: 2, needed: CUBE_MASS + 100, enough: false });
    expect(second!.available).toBeCloseTo(2 * CUBE_MASS + 1.7 * 2 * 1.7);
    expect(rest).toEqual([]);
  });

  test('says which Tier or Target a problem belongs to', () => {
    const level = openLevel([CUBE, BIG_BOX], { targets: ['crate', 'big box'], tierMass: [] });

    expect(findMassProblems(level).map(({ path }) => path)).toEqual([['targets', 1]]);
    expect(findMassProblems({ ...level, targets: ['crate'], tierMass: [1, 90] }).map(({ path }) => path)).toEqual([['tierMass', 1]]);
  });

  test('passes when each Tier can be reached with what fits before it', () => {
    const level = openLevel([CUBE, CUBE, BIG_BOX], { targets: ['big box'], tierMass: [2 * CUBE_MASS, 5] });

    expect(problemsOf(level)).toEqual([]);
  });

  test('exactly enough mass passes', () => {
    const level = openLevel([CUBE], { objects: [CUBE, CUBE, CUBE], targets: ['crate'], tierMass: [CUBE_MASS * 3] });

    expect(problemsOf(level)).toEqual([]);
  });

  test('fails when what fits at a Tier is not enough for the next, although larger objects have the mass', () => {
    const level = openLevel([CUBE, BIG_BOX], { targets: ['big box'], tierMass: [3] });

    expect(problemsOf(level)).toEqual([
      expect.stringMatching(/^Tier 2 can't be reached: it needs 3\.00 .* fit at Tier 1 have only 1\.46$/),
    ]);
  });

  test('mass that was needed for an earlier Tier is not counted again', () => {
    const level = openLevel([CUBE, CUBE], { tierMass: [2, 2] });

    expect(problemsOf(level)).toEqual([expect.stringMatching(/^Tier 3 can't be reached: it needs 4\.00/)]);
  });

  test('fails when a Target is too large at the highest Tier', () => {
    const level = openLevel([CUBE, BIG_BOX], { targets: ['crate', 'big box'], tierMass: [] });

    expect(problemsOf(level)).toEqual([expect.stringMatching(/^Target "big box" can't be swallowed: .* Tier 1,/)]);
  });
});

/** Steers the hole to an object, going around to its end along the x axis first, and waits. */
function canSwallow(spec: ObjectSpec): boolean {
  const simulation = start(openLevel([{ ...spec, x: 0, z: -5 }]));
  drag(simulation, -5, 0, 2);
  drag(simulation, 0, -5, 2);
  drag(simulation, 5, 0, 2.5);
  wait(simulation, 2);
  return swallowed(simulation) === 1;
}

/** The estimate is only useful if physics agrees with it. */
test.each<[name: string, fits: boolean, spec: Omit<ObjectSpec, 'x' | 'z' | 'kind'>]>([
  ['a crate', true, { shape: 'box', size: [1.1, 1.1, 1.1] }],
  ['a wide crate', true, { shape: 'box', size: [1.3, 1, 1.3] }],
  ['a crate that is too wide', false, { shape: 'box', size: [2.2, 1, 2.2] }],
  ['a large ball', true, { shape: 'sphere', size: [1.9, 1.9, 1.9] }],
  ['a ball that is too wide', false, { shape: 'sphere', size: [2.4, 2.4, 2.4] }],
  ['a pole on its side', true, { shape: 'cylinder', size: [0.4, 3.2, 0.4], onItsSide: true }],
  ['a pole that balances across the hole', false, { shape: 'cylinder', size: [0.4, 7, 0.4], onItsSide: true }],
  ['a log that is too thick to tip in', false, { shape: 'box', size: [3.2, 1.8, 1.8] }],
])('physics agrees about %s', (_, expected, spec) => {
  const object: ObjectSpec = { kind: 'thing', x: 0, z: 0, ...spec };

  expect(fits(object, tierRadius(1))).toBe(expected);
  expect(canSwallow(object)).toBe(expected);
});
