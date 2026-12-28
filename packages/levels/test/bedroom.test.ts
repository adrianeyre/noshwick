import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Bot, findHidden, loadPhysics, Simulation, type SimulationState } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readLevel } from '../src/files.ts';

const BEDROOM = fileURLToPath(new URL('../worlds/bedroom/', import.meta.url));
const physics = await loadPhysics();
const levels = [1, 2, 5, 8, 10].map((number) => ({ number, ...readLevel(join(BEDROOM, `${number}.json`)) }));

const countHidden = ({ objects, mechanics }: (typeof levels)[number]['level']) => findHidden(objects, mechanics).size;
const remaining = ({ targets }: SimulationState) => targets.reduce((sum, target) => sum + target.remaining, 0);

test('the Bedroom has the time limits of a World, and only the Finale needs the sixth Tier', () => {
  expect(levels.map(({ level }) => level.timeLimit)).toEqual([90, 90, 120, 120, 150]);
  expect(levels.map(({ level }) => level.tierMass.length + 1)).toEqual([3, 3, 4, 5, 6]);
  expect(levels.at(-1)!.level.targets).toEqual(['wardrobe']);
});

test('later Levels hide more, and under more kinds of furniture', () => {
  const hidden = levels.map(({ level }) => countHidden(level));
  const kinds = levels.map(({ level }) => new Set([...findHidden(level.objects, level.mechanics).values()].map((cover) => level.objects[cover]!.kind)).size);

  expect(hidden).toEqual(hidden.toSorted((a, b) => a - b));
  expect(kinds).toEqual(kinds.toSorted((a, b) => a - b));
  expect(hidden[0]).toBeGreaterThanOrEqual(4);
});

test('no Giant in the Finale lets the Wardrobe in before the sixth Tier', () => {
  expect(levels.at(-1)!.level.powerUps?.map(({ type }) => type)).toEqual(['magnet', 'freeze']);
});

describe.each(levels)('Level $number', ({ level, file, number }) => {
  test('counts its hidden Targets from the start, and shows which furniture hides something', () => {
    const simulation = new Simulation(physics, level, file.seed);
    const { state } = simulation;
    const hidden = findHidden(level.objects, level.mechanics);

    expect(state.objects.filter(({ isHidden }) => isHidden)).toHaveLength(hidden.size);
    expect(new Set(state.hiding)).toEqual(new Set(hidden.values()));
    expect(remaining(state)).toBe(level.objects.filter(({ kind }) => level.targets.includes(kind)).length);
    // Before the Finale, some Targets have to be found.
    if (number < 10) expect([...hidden.keys()].some((index) => level.targets.includes(level.objects[index]!.kind))).toBe(true);
    simulation.free();
  });

  test('brings everything out from under the furniture that the Bot swallows, onto clear ground inside the Level', () => {
    const simulation = new Simulation(physics, level, file.seed);
    const bot = new Bot(level, file.seed);
    const covers = findHidden(level.objects, level.mechanics);
    while (simulation.state.result === 'playing') simulation.step(bot.steer(simulation.state));

    expect(simulation.state.result).toBe('cleared');
    let found = 0;
    for (const [index, cover] of covers) {
      const { isHidden, position } = simulation.state.objects[index]!;
      if (simulation.state.objects[cover]!.phase === 'swallowed') {
        expect(isHidden, `the ${level.objects[index]!.kind} under the ${level.objects[cover]!.kind}`).toBe(false);
        found += 1;
      }
      expect(Math.abs(position[0])).toBeLessThan(level.width / 2);
      expect(Math.abs(position[2])).toBeLessThan(level.depth / 2);
    }
    expect(found).toBeGreaterThanOrEqual(4);
    simulation.free();
  }, 60_000);
});
