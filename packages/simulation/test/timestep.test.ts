import { hrtime } from 'node:process';
import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { Runner, TICKS_PER_SECOND, type SimulationState } from '../src/index.ts';
import { sinCos } from '../src/vector.ts';
import { CUBE, drag, openLevel, start, wait } from './play.ts';
import { createAutopilot, createTown } from './town.ts';

const TOWN = createTown();

/** Plays a town to its end with the autopilot, reading the state at every step. */
function playTown(seed: number): { final: SimulationState; checkpoints: SimulationState[] } {
  const simulation = start(TOWN, seed);
  const play = createAutopilot(simulation, TOWN.targets);
  const checkpoints: SimulationState[] = [];
  while (simulation.state.result === 'playing') {
    play();
    if (simulation.state.tick % (10 * TICKS_PER_SECOND) === 0) checkpoints.push(simulation.state);
  }
  const final = simulation.state;
  simulation.free();
  return { final, checkpoints };
}

test('the same Level, seed and drags give identical results, faster than real time', () => {
  const before = hrtime.bigint();
  const first = playTown(1);
  const seconds = Number(hrtime.bigint() - before) / 1e9;
  const second = playTown(1);

  expect(first.final.objects.length).toBeGreaterThan(150);
  expect(first.final.tier).toBe(6);
  expect(first.final.result).toBe('cleared');
  expect(second).toEqual(first);
  expect(seconds).toBeLessThan(first.final.tick / TICKS_PER_SECOND);
}, 60_000);

test('the seed decides everything random', () => {
  const level = openLevel([{ ...CUBE, turn: 'random' }, { ...CUBE, x: 5, turn: 30 }]);
  const turns = (seed: number) => start(level, seed).state.objects.map(({ rotation }) => rotation);

  expect(turns(1)).toEqual(turns(1));
  expect(turns(2)[0]).not.toEqual(turns(1)[0]);
  expect(turns(2)[1]).toEqual(turns(1)[1]);
});

test('reading the state never changes the simulation', () => {
  const level = openLevel([CUBE, { ...CUBE, z: -8 }], { tierMass: [1] });
  const watched = start(level);
  const ignored = start(level);
  const kept = watched.state;
  const copy = structuredClone(kept);

  drag(watched, 0, -9, 3, () => void watched.state);
  drag(ignored, 0, -9, 3);

  expect(watched.state).toEqual(ignored.state);
  expect(watched.state.tier).toBe(2);
  // An old state stays as it was, and can't be used to interfere.
  expect(kept).toEqual(copy);
  expect(() => Object.assign(watched.state.hole, { x: 9 })).toThrow(TypeError);
  expect(() => Object.assign(watched.state.objects[1]!.position, [9, 9, 9])).toThrow(TypeError);
});

test.each([24, 30, 60, 144, 240])('at %i frames per second, the same drag gives the same result', (framesPerSecond) => {
  const expected = start(openLevel([CUBE]));
  expected.step({ x: 0, z: -5 });
  while (expected.state.tick < 120) expected.step();

  const simulation = start(openLevel([CUBE]));
  const runner = new Runner(simulation);
  runner.advance(1 / framesPerSecond, { x: 0, z: -5 });
  let frames = 1;
  while (simulation.state.tick < 120) {
    runner.advance(1 / framesPerSecond);
    frames += 1;
    expect(runner.between).toBeGreaterThanOrEqual(0);
    expect(runner.between).toBeLessThan(1);
  }

  expect(simulation.state).toEqual(expected.state);
  expect(Math.abs(frames - 2 * framesPerSecond)).toBeLessThanOrEqual(1);
});

test('after a long pause the game carries on from where it was', () => {
  const simulation = start(openLevel([]));

  new Runner(simulation).advance(60);

  expect(simulation.state.tick).toBeLessThan(10);
});

test('nothing moves once the Level has ended', () => {
  const simulation = start(openLevel([CUBE], { timeLimit: 1 }));
  const runner = new Runner(simulation);
  drag(simulation, 0, -5, 1);
  const ended = simulation.state;
  expect(ended.result).toBe('failed');

  wait(simulation, 1);

  expect(simulation.state).toEqual(ended);
  expect(runner.between).toBe(1);
});

test('sines and cosines are accurate without Math.sin', () => {
  for (let degrees = -720; degrees <= 720; degrees += 7.5) {
    const [sin, cos] = sinCos(degrees);
    expect(sin).toBeCloseTo(Math.sin((degrees * Math.PI) / 180), 14);
    expect(cos).toBeCloseTo(Math.cos((degrees * Math.PI) / 180), 14);
  }
});

// Lint bans Math.random, Math.sin and similar here, but has no rule for the power operator.
test('the simulation never uses **, which engines may round differently', () => {
  const folder = new URL('../src/', import.meta.url);
  for (const file of readdirSync(folder, { encoding: 'utf8', recursive: true })) {
    if (!file.endsWith('.ts')) continue;
    const code = readFileSync(new URL(file, folder), 'utf8').replaceAll(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');
    expect(code, file).not.toContain('**');
  }
});
