import type { InstancedMesh } from 'three';
import { afterEach, describe, expect, test } from 'vitest';
import { loadPhysics, parseLevel, type BellState } from '@noshwick/simulation';
import { CrowdBatches } from '../src/play/crowds.ts';
import { CrowdWays, markStrength } from '../src/play/crowd-ways.ts';
import { Game } from '../src/play/game.ts';
import { cubes, SILENT } from './scene.ts';

const physics = await loadPhysics();
const bell = { type: 'bell', first: 1, every: 60, warning: 2, speed: 2, people: ['pupil red', 'pupil blue'], crowds: [{ path: [[-21, -8], [21, -8]], size: 6 }] };
const level = parseLevel({ ...cubes([[15, 15]], 90), mechanics: [bell] });
const games: Game[] = [];
afterEach(() => games.splice(0).forEach((game) => game.free()));

function open(sounds = SILENT) {
  const game = new Game(physics, level, sounds);
  games.push(game);
  game.steering.drag(0, 0.001);
  return game;
}

const RINGING: BellState = { rings: 1, warning: 1, isOut: false };
const OUT: BellState = { rings: 1, warning: 0, isOut: true };
const QUIET: BellState = { rings: 1, warning: 0, isOut: false };

describe('marking the way of a crowd', () => {
  test('is strongest while the bell rings, weaker while the crowd is out, and gone afterwards', () => {
    expect(markStrength(null, false)).toBe(0);
    expect(markStrength(QUIET, false)).toBe(0);
    expect(markStrength(RINGING, true)).toBeGreaterThan(markStrength(OUT, true));
    expect(markStrength(OUT, true)).toBeGreaterThan(0);
  });

  test('does not flash for players who prefer less motion', () => {
    const [steady, flashing] = [true, false].map((still) => new Set([1, 0.9, 0.8, 0.7].map((warning) => markStrength({ ...RINGING, warning }, still))));
    expect(steady!.size).toBe(1);
    expect(flashing!.size).toBeGreaterThan(1);
  });

  test('shows one strip for each crowd, only once the bell rings', () => {
    const ways = new CrowdWays(level, true);
    const hole = { x: 0, z: 0, radius: 1 };
    expect(ways.group.children).toHaveLength(1);
    ways.draw(QUIET, hole, 0.1);
    expect(ways.group.visible).toBe(false);
    ways.draw(RINGING, hole, 0.1);
    expect(ways.group.visible).toBe(true);
    ways.draw(QUIET, hole, 1);
    expect(ways.group.visible).toBe(false);
    ways.dispose();
  });
});

/** Plays until everyone has gone in at the other door, and returns what was seen and heard. */
function watch(still: boolean) {
  const heard: string[] = [];
  const game = open({ ...SILENT, ringBell: () => heard.push(game.getStatus().ringing ? 'late' : 'bell') });
  const batches = new CrowdBatches(level, still);
  const steps: { people: number; drawn: number; ringing: boolean }[] = [];
  for (let frame = 0; frame < 60 * 40; frame += 1) {
    game.advance(1 / 60);
    batches.draw({ state: game.state, between: game.between, eye: [0, 12, 10], height: 800, quality: 'low', seconds: 1 / 60, elapsed: 1 / 60 });
    const drawn = (batches.group.children as InstancedMesh[]).reduce((sum, { count }) => sum + count, 0);
    steps.push({ people: game.state.people.length, drawn, ringing: game.getStatus().ringing });
  }
  batches.dispose();
  return { heard, steps };
}

describe('a crowd', () => {
  test('is announced by the bell, which is heard and seen before anyone comes out', () => {
    const { heard, steps } = watch(false);
    expect(heard).toEqual(['bell']);
    const shown = steps.findIndex(({ ringing }) => ringing);
    const out = steps.findIndex(({ people }) => people > 0);
    expect(shown).toBeGreaterThan(0);
    expect(out - shown).toBeGreaterThanOrEqual(2 * 60 - 1);
    expect(steps[out]!.ringing).toBe(false);
  });

  test('is drawn whole for as long as it is outside, before its models have arrived too', () => {
    const { steps } = watch(true);
    expect(Math.max(...steps.map(({ people }) => people))).toBe(6);
    expect(steps.every(({ people, drawn }) => people === drawn)).toBe(true);
    expect(steps.at(-1)!.people).toBe(0);
  });
});
