import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Bot, chooseSymbols, findRouteProblems, fits, loadPhysics, Simulation, tierRadius, withoutPowerUps, type ObjectSpec } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readLevel } from '../src/files.ts';

const EGYPT = fileURLToPath(new URL('../worlds/ancient-egypt/', import.meta.url));
const physics = await loadPhysics();
const levels = [1, 2, 5, 8, 10].map((number) => ({ number, ...readLevel(join(EGYPT, `${number}.json`)) }));
type Level = (typeof levels)[number]['level'];

const gatesOf = ({ obstacles }: Level) => (obstacles ?? []).flatMap((item) => (item.type === 'gate' ? [item] : []));
const keysOf = (level: Level) => new Set(gatesOf(level).map(({ key }) => key));
/** Every Level but the second, which Endless plays and so can't have gates. */
const locked = levels.filter(({ level }) => gatesOf(level).length > 0);

test('the first Level has one chamber, whose key lies on the way to it', () => {
  const [{ level }] = levels as [(typeof levels)[number]];
  const [gate, ...others] = gatesOf(level);
  expect(others).toEqual([]);
  const [key] = level.objects.filter(({ kind }) => kind === gate!.key);
  // The hole starts at 0, 0, in line with the key and the gate.
  expect([key!.x, gate!.x]).toEqual([0, 0]);
  expect(key!.z).toBeLessThan(0);
  expect(key!.z).toBeGreaterThan(gate!.z);
});

test('later Levels seal the key of one chamber in another', () => {
  expect(levels.map(({ level }) => gatesOf(level).length)).toEqual([1, 0, 2, 1, 2]);
  for (const { number, level } of locked.filter(({ level: { obstacles } }) => obstacles!.filter(({ type }) => type === 'gate').length > 1)) {
    // Without the first key, the second can't be reached.
    const [first, second] = [...keysOf(level)].map((key) => findRouteProblems({ ...level, objects: level.objects.filter(({ kind }) => kind !== key) }).length);
    expect([first, second].toSorted(), `Level ${number}`).toEqual([1, 2]);
  }
});

describe.each(locked)('Level $number', ({ level, file }) => {
  test('has one key of each kind, which any hole can swallow, with a symbol of its own', () => {
    const symbols = chooseSymbols(file.obstacles);
    expect([...symbols.keys()]).toEqual([...keysOf(level)]);
    expect(new Set(symbols.values()).size).toBe(symbols.size);
    for (const key of keysOf(level)) {
      const found = level.objects.filter(({ kind }) => kind === key);
      expect(found).toHaveLength(1);
      expect(fits(found[0]!, tierRadius(1))).toBe(true);
    }
  });

  test('can still be opened by a hole that leaves the keys until it has grown', () => {
    const keys = keysOf(level);
    for (let tier = 1; tier <= level.tierMass.length + 1; tier += 1) {
      // Only a hole of this Tier can swallow keys of this size, so the keys have to wait for it.
      const wide = 1.89 * tierRadius(tier);
      const objects = level.objects.map((spec): ObjectSpec => (keys.has(spec.kind) ? { ...spec, shape: 'sphere', size: [wide, wide, wide] } : spec));
      const grown = { ...level, objects, tierMass: Array.from({ length: tier - 1 }, () => 0.01) };
      const problems = findRouteProblems(grown).filter(({ path }) => path[0] === 'obstacles');
      expect(problems, `at Tier ${tier}`).toEqual([]);
    }
  });

  test('opens each chamber when its key is swallowed, and not before', () => {
    const played = withoutPowerUps(level);
    const simulation = new Simulation(physics, played, file.seed);
    const bot = new Bot(played, file.seed);
    let opened = 0;
    while (simulation.state.result === 'playing' && opened < gatesOf(level).length) {
      simulation.step(bot.steer(simulation.state));
      const { gates, objects } = simulation.state;
      opened = gates.filter(({ isOpen }) => isOpen).length;
      for (const { key, isOpen } of gates) {
        const isSwallowed = objects.some(({ phase, spec }) => spec.kind === key && phase === 'swallowed');
        if (isOpen !== isSwallowed) expect(isOpen, `the gate of the ${key}`).toBe(isSwallowed);
      }
    }
    expect(opened).toBe(gatesOf(level).length);
    simulation.free();
  }, 120_000);
});
