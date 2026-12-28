import { fileURLToPath } from 'node:url';
import { fits, loadPhysics, massOf, type ObjectSpec, Simulation, tierRadius } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readLevel } from '../src/files.ts';

// The first Level has nobody to explain it, so its layout has to. These are the rules that make it do so.

const { level, file } = readLevel(fileURLToPath(new URL('../worlds/city/1.json', import.meta.url)));

/** Metres that a phone held upright shows to each side of the hole at the start, and ahead of it, clear of the lists at the top. */
const BESIDE = 3.9;
const AHEAD = 5.5;
/** Metres of clear ground from one thing in the trail to the next, which the hole covers in under half a second. */
const STEP = 1.6;
/** Metres from something that is too big to something that fits, which the hole covers in about a second. */
const SOON = 5;

const fitsAt = (spec: ObjectSpec, tier: number) => fits(spec, tierRadius(tier));
const reach = ({ size }: ObjectSpec) => Math.max(size[0], size[2]) / 2;
const away = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);
const isDriving = ({ kind, x, z }: ObjectSpec) => kind === 'taxi' && (Math.abs(Math.abs(x) - 9.9) < 1 || Math.abs(Math.abs(z) - 8.4) < 1);
const still = level.objects.filter((spec) => !isDriving(spec));
const small = still.filter((spec) => fitsAt(spec, 1));

describe('the first Level teaches itself', () => {
  test('nothing is nudged at the start by something that it overlaps', async () => {
    const simulation = new Simulation(await loadPhysics(), level, file.seed);
    for (let tick = 0; tick < 120; tick += 1) simulation.step({ x: 0, z: 0 });
    const moved = simulation.state.objects.flatMap(({ spec, position: [x, , z] }) => (!isDriving(spec) && away({ x, z }, spec) > 0.02 ? [`${spec.kind} at ${spec.x}, ${spec.z}`] : []));
    simulation.free();
    expect(moved).toEqual([]);
  });

  test('steering: the first small thing is straight ahead, and nothing falls in without a move', () => {
    const [first] = small.toSorted((a, b) => away(a, { x: 0, z: 0 }) - away(b, { x: 0, z: 0 }));
    expect(Math.abs(first!.x)).toBeLessThan(0.5);
    expect(first!.z).toBeLessThan(0);
    expect(away(first!, { x: 0, z: 0 }) - reach(first!)).toBeGreaterThan(1.2);
    expect(away(first!, { x: 0, z: 0 })).toBeLessThan(3);
  });

  test('growth: from there, a trail of small things leads to the second Tier', () => {
    const left = new Set(small);
    let at = { x: 0, z: 0 };
    let mass = 0;
    let far = 0;
    while (mass < level.tierMass[0]!) {
      const from = at;
      const gap = (spec: ObjectSpec) => away(spec, from) - reach(spec);
      const next = [...left].toSorted((a, b) => gap(a) - gap(b))[0]!;
      // The hole is a metre wide on each side.
      expect(gap(next) - 1, `the way to ${next.kind} at ${next.x}, ${next.z}`).toBeLessThan(STEP);
      left.delete(next);
      mass += massOf(next);
      at = next;
      far = Math.max(far, away(next, { x: 0, z: 0 }));
    }
    expect(level.objects.length - left.size).toBeGreaterThan(5);
    expect(far).toBeLessThan(8);
  });

  test('Targets: some are in view from the start, too big to swallow yet and small enough at the next Tier', () => {
    const inView = still.filter(({ kind, x, z }) => level.targets.includes(kind) && Math.abs(x) < BESIDE && Math.abs(z) < AHEAD);
    expect(inView.length).toBeGreaterThanOrEqual(2);
    for (const target of inView) {
      expect(fitsAt(target, 1)).toBe(false);
      expect(fitsAt(target, 2)).toBe(true);
    }
  });

  test('fit: whoever tries something too big finds something that fits close by', () => {
    for (const tier of [1, 2]) {
      const fitting = still.filter((spec) => fitsAt(spec, tier));
      for (const big of still.filter((spec) => !fitsAt(spec, tier))) {
        const nearest = Math.min(...fitting.map((spec) => away(spec, big) - reach(spec) - reach(big)));
        expect(nearest, `beside ${big.kind} at ${big.x}, ${big.z}, at Tier ${tier}`).toBeLessThan(SOON);
      }
    }
  });
});
