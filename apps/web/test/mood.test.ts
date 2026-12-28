import { loadPhysics, parseLevel, type SimulationState } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { COSMETICS } from '../src/cosmetics/catalogue.ts';
import { Game } from '../src/play/game.ts';
import { HoleMeshes, NOTHING_WORN } from '../src/play/hole.ts';
import { type Face, FEELINGS, IDLE_AFTER, Mood } from '../src/play/mood.ts';
import { crustAt, INNER_EDGE, MOST, Nosh } from '../src/play/nosh.ts';
import { box, cubes, SILENT } from './scene.ts';
import city from '../../../packages/levels/worlds/city/1.json' with { type: 'json' };

const physics = await loadPhysics();
const FRAME = 1 / 60;

/** A moment of play in which nothing happens, apart from the changes. */
const moment = (tick: number, changes: Partial<SimulationState> = {}): SimulationState =>
  ({ tick, hole: { x: 0, z: 0, radius: 1 }, objects: [], tier: 1, shrinkLeft: 0, combo: { count: 0, multiplier: 1, left: 0 }, result: 'playing', endless: null, ...changes }) as SimulationState;

/** What Nosh feels after one moment has followed another. */
function feelingAfter(...moments: readonly Partial<SimulationState>[]) {
  const mood = new Mood(false);
  moments.forEach((changes, index) => {
    mood.watch(moment(index, changes));
    mood.advance(FRAME);
  });
  return mood.feeling;
}

const bomb = (x: number) => ({ ...box([0.8, 0.8, 0.8], x, 0), spec: { ...box([0.8, 0.8, 0.8], x, 0).spec, pickup: { type: 'bomb', shrink: 5 } } }) as unknown as ReturnType<typeof box>;

describe('Nosh reacts to', () => {
  const swallowed = { ...box([1, 1, 1], 0, 0), phase: 'swallowed' } as const;

  test.each([
    ['swallowing', 'swallow', [{ objects: [box([1, 1, 1], 0, 0, 'falling')] }, { objects: [swallowed] }]],
    ['a Combo', 'combo', [{}, { combo: { count: 5, multiplier: 2, left: 1 } }]],
    ['a new Tier', 'grow', [{}, { tier: 2 }]],
    ['a Shrink', 'shrink', [{}, { shrinkLeft: 5 }]],
    ['a clear', 'clear', [{}, { result: 'cleared' }]],
    ['a failure', 'fail', [{}, { result: 'failed' }]],
  ] as const)('%s', (_, feeling, moments) => {
    expect(feelingAfter(...moments)).toBe(feeling);
  });

  test('a near miss, once the hole has left behind what it was almost swallowing', () => {
    const [near, far] = [box([1.4, 1, 1.4], 0.9, 0), box([1.4, 1, 1.4], 3, 0)];
    expect(feelingAfter({ objects: [near] }, { objects: [near] })).toBeNull();
    expect(feelingAfter({ objects: [near] }, { objects: [near] }, { objects: [far] })).toBe('miss');
    // One that was never near is nothing to be sorry about, and neither is one that fell in.
    expect(feelingAfter({ objects: [far] }, { objects: [far] })).toBeNull();
    expect(feelingAfter({ objects: [near] }, { objects: [near] }, { objects: [{ ...near, phase: 'falling' }] })).toBeNull();
  });

  test('a bomb that it only just missed', () => {
    expect(feelingAfter({ objects: [bomb(1.6)] }, { objects: [bomb(1.6)] }, { objects: [bomb(4)] })).toBe('miss');
  });

  test('a Shrink until it ends', () => {
    expect(feelingAfter({}, { shrinkLeft: 1 }, { shrinkLeft: 0.5, tier: 1 })).toBe('shrink');
    expect(feelingAfter({}, { shrinkLeft: 1 }, { shrinkLeft: 0 })).toBeNull();
  });
});

test('Nosh idles once the player has stopped for a while, and stops idling when they go on', () => {
  const mood = new Mood(false);
  const faces: Face[] = [];
  for (let tick = 0; tick < (IDLE_AFTER + 8) * 60; tick += 1) {
    mood.watch(moment(tick));
    faces.push(mood.advance(FRAME));
  }
  expect(mood.feeling).toBe('idle');
  const later = faces.slice(Math.ceil(IDLE_AFTER * 60) + 1);
  expect(Math.max(...faces.slice(0, IDLE_AFTER * 60 - 1).map(({ swell }) => swell))).toBe(0);
  expect(Math.max(...later.map(({ swell }) => swell))).toBeGreaterThan(0.2);
  expect(Math.max(...later.map(({ tongue }) => tongue))).toBeGreaterThan(0.4);
  mood.watch(moment(10_000, { hole: { x: 50, z: 0, radius: 1 } }));
  mood.advance(FRAME);
  expect(mood.feeling).toBeNull();
});

test('with reduced motion, every reaction is one pose', () => {
  for (const feeling of FEELINGS) {
    const mood = new Mood(true);
    mood.feel(feeling);
    expect(mood.advance(FRAME), feeling).toEqual(mood.advance(FRAME));
  }
  const idle = new Mood(true);
  idle.advance(IDLE_AFTER + 3);
  expect(idle.advance(FRAME)).toEqual(idle.advance(2));
});

test('the opening never looks wider or narrower than it is, whatever face Nosh makes', () => {
  const nosh = new Nosh();
  const crust = nosh.group.children.map((mesh) => (mesh as unknown as { geometry: { getAttribute(name: string): { count: number; getX(index: number): number; getZ(index: number): number } } }).geometry.getAttribute('position'))[1]!;
  for (const feeling of FEELINGS) {
    const mood = new Mood(false);
    mood.feel(feeling);
    for (let time = 0; time < 2; time += FRAME * 3) {
      const face = mood.advance(FRAME * 3);
      nosh.show(face);
      const away = Array.from({ length: crust.count }, (_, index) => Math.hypot(crust.getX(index), crust.getZ(index)));
      expect(Math.min(...away)).toBeCloseTo(INNER_EDGE, 5);
      expect(Math.max(...away)).toBeLessThanOrEqual(INNER_EDGE + MOST + 1e-6);
      expect(crustAt(time, face).height).toBeGreaterThan(0);
    }
  }
  nosh.dispose();
});

/** Plays the same run of the Bot, and gives everything that the simulation has to say about it. */
function runWith(level: object, follow: (game: Game) => void): string {
  const game = new Game(physics, parseLevel(level), SILENT, { botSeed: 1 });
  const seen: unknown[] = [];
  for (let frame = 0; frame < 60 * 25; frame += 1) {
    game.advance(FRAME);
    follow(game);
    if (frame % 60 === 0) seen.push(game.state.hole, game.state.score, game.state.timeLeft, game.state.objects.map(({ position, rotation, phase }) => [position, rotation, phase]));
  }
  seen.push(game.state.result, game.state.stars, game.state.tick);
  game.free();
  return JSON.stringify(seen);
}

test('a Level goes exactly the same with Nosh’s reactions and without them', () => {
  const plain = runWith(city, () => {});
  for (const still of [false, true]) {
    const mood = new Mood(still);
    const meshes = new HoleMeshes({ ...NOTHING_WORN, skin: COSMETICS[0]!.id }, still);
    const felt = new Set<string | null>();
    const result = runWith(city, (game) => {
      mood.watch(game.state);
      meshes.draw(game.state.hole, game.sinceSwallow, FRAME, mood.advance(FRAME));
      felt.add(mood.feeling);
    });
    meshes.dispose();
    expect(result).toBe(plain);
    // Otherwise there would have been nothing to change it.
    expect(felt.size).toBeGreaterThan(3);
  }
}, 120_000);

test('starting again forgets what happened before', () => {
  const game = new Game(physics, parseLevel(cubes([[0, 0]])), SILENT);
  const mood = new Mood(false);
  game.steering.drag(0.1, 0);
  for (let frame = 0; frame < 120; frame += 1) {
    game.advance(FRAME);
    mood.watch(game.state);
    mood.advance(FRAME);
  }
  expect(mood.feeling).toBe('clear');
  game.restart();
  mood.watch(game.state);
  expect(mood.feeling).toBeNull();
  game.free();
});
