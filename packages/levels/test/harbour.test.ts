import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPhysics, massOf, measureTiers, Simulation } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readLevel } from '../src/files.ts';

const HARBOUR = fileURLToPath(new URL('../worlds/harbour/', import.meta.url));
const physics = await loadPhysics();
const levels = [1, 2, 5, 8, 10].map((number) => ({ number, ...readLevel(join(HARBOUR, `${number}.json`)) }));
type Level = (typeof levels)[number]['level'];

/** The first Tier at which an object fits, from 1. */
const firstTier = (object: Level['objects'][number]) => 1 + measureTiers([object], [1, 1, 1, 1, 1, 1]).findIndex(({ available }) => available > 0);

const tideOf = ({ mechanics }: Level) => (mechanics ?? []).find((mechanic) => mechanic.type === 'tide')!;
const isAfloat = (level: Level, x: number, z: number) => tideOf(level).water.some((pool) => Math.abs(x - pool.x) <= pool.width / 2 && Math.abs(z - pool.z) <= pool.depth / 2);

test('the Harbour has the time limits of a World, and only the Finale needs the sixth Tier', () => {
  expect(levels.map(({ level }) => level.timeLimit)).toEqual([90, 90, 120, 120, 150]);
  expect(levels.map(({ level }) => level.tierMass.length + 1)).toEqual([3, 3, 4, 5, 6]);
  expect(levels.at(-1)!.level.targets).toEqual(['cargo ship']);
});

test('the first Level has the gentlest tide with the longest warning, away from the start', () => {
  const [first, ...others] = levels.map(({ level }) => tideOf(level));
  for (const other of others) {
    expect(other.speed).toBeGreaterThan(first!.speed);
    expect(other.warning).toBeLessThan(first!.warning);
    expect(other.runs).toBeLessThan(first!.runs);
  }
  expect(isAfloat(levels[0]!.level, 0, 0)).toBe(false);
});

test('the first Level can be cleared without going onto the water', () => {
  const { level } = levels[0]!;
  const onDock = level.objects.filter(({ x, z }) => !isAfloat(level, x, z));
  for (const kind of level.targets) expect(onDock.some((object) => object.kind === kind)).toBe(true);
});

test('later Levels have a faster tide and more afloat', () => {
  const speeds = levels.map(({ level }) => tideOf(level).speed);
  const counts = levels.map(({ level }) => level.objects.filter(({ x, z }) => isAfloat(level, x, z)).length);
  for (const values of [speeds, counts]) expect(values).toEqual(values.toSorted((a, b) => a - b));
});

test('one Level has heavy items and the Weight rule', () => {
  const heavy = levels.filter(({ level }) => level.obstacles?.some(({ type }) => type === 'heavy') && level.specialRules?.some(({ type }) => type === 'weight'));
  expect(heavy.map(({ number }) => number)).toEqual([5]);
});

test('nothing in the Finale is as heavy as the Cargo ship, and no Giant lets it in early', () => {
  const { level } = levels.at(-1)!;
  const [ship, ...others] = level.objects.toSorted((a, b) => massOf(b) - massOf(a));
  expect(ship!.kind).toBe('cargo ship');
  expect(massOf(others[0]!)).toBeLessThan(massOf(ship!));
  expect(firstTier(ship!)).toBe(6);
  expect(level.powerUps?.map(({ type }) => type)).toEqual(['magnet', 'freeze']);
});

test('has things to swallow at every Tier, of at least 25 kinds', () => {
  const kinds = new Map(levels.flatMap(({ level }) => level.objects.map((object) => [object.kind, object] as const)));
  const perTier = [0, 0, 0, 0, 0, 0];
  for (const object of kinds.values()) perTier[firstTier(object) - 1]! += 1;
  expect(kinds.size).toBeGreaterThanOrEqual(25);
  for (const count of perTier) expect(count).toBeGreaterThan(0);
});

describe.each(levels)('Level $number', ({ level, file }) => {
  test('the tide takes what floats and brings it back, and leaves the dock and every Target in reach', () => {
    const simulation = new Simulation(physics, level, file.seed);
    const { runs, slack } = tideOf(level);
    const run = (seconds: number) => {
      for (let tick = 0; tick < seconds * 60; tick += 1) simulation.step({ x: 0, z: 0 });
      return simulation.state.objects.map(({ position: [x, , z] }) => ({ x, z }));
    };
    simulation.step({ x: 0.01, z: 0 });
    const start = simulation.state.objects.map(({ spec: { kind, x, z } }) => ({ kind, x, z }));
    const out = run(runs + slack);
    const back = run(runs + slack);

    const along = tideOf(level).direction === 90 ? 'z' : 'x';
    let turned = 0;
    start.forEach(({ kind, x, z }, index) => {
      const { phase } = simulation.state.objects[index]!;
      if (phase === 'swallowed') return;
      if (isAfloat(level, x, z)) {
        // Something nearer the far bank has less room to drift, but the tide still has hold of it.
        expect(simulation.state.tide!.afloat, `${kind} from ${x}, ${z}`).toContain(index);
        if (out[index]![along] > start[index]![along] + 1 && back[index]![along] < out[index]![along] - 1) turned += 1;
      } else {
        expect(Math.hypot(back[index]!.x - x, back[index]!.z - z), `${kind} from ${x}, ${z}`).toBeLessThan(0.5);
      }
      if (!level.targets.includes(kind)) return;
      expect(phase, kind).toBe('standing');
      expect(Math.abs(back[index]!.x), kind).toBeLessThan(level.width / 2);
      expect(Math.abs(back[index]!.z), kind).toBeLessThan(level.depth / 2);
    });
    expect(turned).toBeGreaterThanOrEqual(5);
    simulation.free();
  }, 60_000);
});
