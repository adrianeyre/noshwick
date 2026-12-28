import { expect, test } from 'vitest';
import type { MechanicSettings, ObjectSpec } from '../src/index.ts';
import { belt, CUBE, openLevel, start, wait } from './play.ts';

const WIND: MechanicSettings = { type: 'wind', direction: 0, strength: 3, gust: 2, calm: 0 };
const BALL: ObjectSpec = { kind: 'ball', shape: 'sphere', size: [1, 1, 1], x: 0, z: 5 };

test('wind rolls a ball and leaves a crate standing', () => {
  const simulation = start(openLevel([CUBE, BALL], { mechanics: [WIND] }));

  wait(simulation, 2);

  expect(simulation.state.objects[0]!.position[0]).toBeCloseTo(0, 1);
  expect(simulation.state.objects[1]!.position[0]).toBeGreaterThan(1);
});

test('the seed chooses when the first gust comes', () => {
  const level = openLevel([BALL], { mechanics: [{ ...WIND, calm: 6 }] });
  const rolled = (seed: number) => {
    const simulation = start(level, seed);
    wait(simulation, 2);
    return simulation.state.objects[0]!.position[0];
  };

  expect(rolled(1)).toBe(rolled(1));
  expect(new Set([1, 2, 3, 4, 5, 6].map(rolled)).size).toBeGreaterThan(1);
});

test('Mechanics work together on the same object', () => {
  // Strong enough to overcome the belt's grip, which also brings things back to its middle.
  const mechanics: MechanicSettings[] = [belt([[-5, -5], [5, -5]]), { ...WIND, direction: 90, strength: 15 }];
  const together = start(openLevel([{ ...BALL, z: -5 }], { mechanics }));

  wait(together, 1);

  const [x, , z] = together.state.objects[0]!.position;
  expect(x).toBeGreaterThan(0.7);
  expect(z).toBeGreaterThan(-4.5);
});
