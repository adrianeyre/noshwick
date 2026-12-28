import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { basename, dirname } from 'node:path';
import { Endless, EndlessBot, loadPhysics, withoutPowerUps } from '@noshwick/simulation';
import { expect, test, vi } from 'vitest';
import { isEndlessLevel } from '../src/endless.ts';
import { findLevelFiles, readLevel } from '../src/files.ts';

/** The physics engine's memory, which it keeps to itself. */
const memories: { readonly buffer: ArrayBuffer }[] = [];
type Instantiate = (...values: unknown[]) => Promise<{ readonly instance: { readonly exports: { readonly memory: { readonly buffer: ArrayBuffer } } } }>;
// TypeScript knows WebAssembly only together with everything else in a browser.
const { WebAssembly: assembly } = globalThis as unknown as { WebAssembly: { instantiate: Instantiate } };
const { instantiate } = assembly;
vi.spyOn(assembly, 'instantiate').mockImplementation(async (...values) => {
  const result = await instantiate(...values);
  memories.push(result.instance.exports.memory);
  return result;
});

const physics = await loadPhysics();
setFlagsFromString('--expose-gc');
const collectGarbage = runInNewContext('gc') as () => void;

const nameOf = (file: string) => `${basename(dirname(file))}/${basename(file, '.json')}`;
const levels = findLevelFiles().filter((file) => isEndlessLevel(nameOf(file)));

/** Has the Bot clear some Waves, with all the time that it needs, and calls back as each one begins. */
function play(file: string, waves: number, onWave: (run: Endless) => void = () => {}): void {
  const { file: { seed }, level: whole } = readLevel(file);
  const level = withoutPowerUps(whole);
  const run = new Endless(physics, level, seed, 3600);
  const bot = new EndlessBot(level, seed);
  let wave = 1;
  while (wave <= waves && run.state.result === 'playing') {
    run.step(bot.steer(run.state));
    const { endless } = run.state;
    if (endless!.wave === wave || endless!.refill) continue;
    wave = endless!.wave;
    onWave(run);
  }
  run.free();
  expect(wave).toBe(waves + 1);
}

test('every World has a Level for Endless', () => {
  const worlds = new Set(findLevelFiles().map(nameOf).map((id) => id.split('/')[0]).filter((world) => world !== 'examples'));
  expect(levels).toHaveLength(worlds.size);
});

test.each(levels.map((file) => [nameOf(file), file]))('%s refills around the hole and can be cleared again', (_, file) => {
  play(file, 2, ({ state: { hole, objects } }) => {
    expect(hole.radius).toBe(1);
    for (const { position: [x, , z], spec: { kind, size, onItsSide } } of objects) {
      // At least the narrowest half of it, and the ground that is left clear.
      const half = Math.min(onItsSide ? size[1] : size[0], size[2]) / 2;
      expect(Math.hypot(x - hole.x, z - hole.z), kind).toBeGreaterThan(1 + 0.5 + half);
    }
  });
}, 120_000);

test('a run of 20 Waves takes no more memory or time as it goes on', () => {
  const file = levels.find((each) => nameOf(each) === 'farmyard/2')!;
  const measured: { engine: number; heap: number; perStep: number }[] = [];
  let since = { time: performance.now(), tick: 0 };
  play(file, 20, ({ state: { tick } }) => {
    const perStep = (performance.now() - since.time) / (tick - since.tick);
    collectGarbage();
    measured.push({ engine: memories.reduce((sum, { buffer }) => sum + buffer.byteLength, 0), heap: process.memoryUsage().heapUsed, perStep });
    since = { time: performance.now(), tick };
  });

  expect(memories.length).toBeGreaterThan(0);
  const [early, late] = [measured.slice(2, 7), measured.slice(-5)];
  const most = (values: typeof measured, key: 'engine' | 'heap') => Math.max(...values.map((value) => value[key]));
  expect(most(late, 'engine')).toBeLessThanOrEqual(most(early, 'engine'));
  expect(most(late, 'heap')).toBeLessThan(most(early, 'heap') + 2e6);
  // The best of several Waves, because other work on the machine can slow any one of them down.
  const best = (values: typeof measured) => Math.min(...values.map(({ perStep }) => perStep));
  expect(best(late)).toBeLessThan(best(early) * 2);
}, 180_000);
