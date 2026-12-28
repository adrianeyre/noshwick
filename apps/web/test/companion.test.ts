import { loadPhysics, parseLevel, type SimulationState } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { avatarBox, avatarScale, CompanionPath, covered, PLACES, placeAt, reactionTo } from '../src/play/companion.ts';
import { Game } from '../src/play/game.ts';
import { holeBetween } from '../src/play/view.ts';
import { box, cubes, SILENT } from './scene.ts';

const physics = await loadPhysics();
const LANDSCAPE = 16 / 9;
const PORTRAIT = 390 / 844;
/** The narrowest and widest that the hole ever is. */
const RADII = [0.6, 1, 1.7, 2.6, 3.8, 5];

function moment(changes: Partial<SimulationState> = {}): SimulationState {
  const hole = { x: 0, z: 0, radius: 1 };
  return {
    tick: 1, hole, previousHole: hole, objects: [], hiding: [], tier: 1, tiers: 3, meter: 0, shrinkLeft: 0, targets: [], timeLeft: 30,
    result: 'playing', stars: 0, score: 0, combo: { count: 0, multiplier: 1, left: 0 },
    aim: { x: 0, z: 0 }, topSpeed: 7, solids: [], gates: [], effects: [], load: { count: 0, limit: null, speed: 1, left: 0 }, next: null, mistakes: 0, people: [], bell: null, heated: [], sprinklers: [], tide: null, waves: null, ghosts: [], belts: [], isSliding: false, burns: 0, cranes: [], endless: null, ...changes,
  };
}

/** The share of the opening that a box on the screen covers. */
function hides(at: ReturnType<typeof avatarBox>, radius: number): number {
  const down = Math.sin((55 * Math.PI) / 180);
  let hidden = 0;
  let points = 0;
  for (let x = -1; x <= 1; x += 0.05) {
    for (let z = -1; z <= 1; z += 0.05) {
      if (Math.hypot(x, z) > 1) continue;
      points += 1;
      const [u, v] = [x * radius, z * radius * down];
      if (u > at.left && u < at.right && v > at.top && v < at.bottom) hidden += 1;
    }
  }
  return hidden / points;
}

/** Where the Avatar comes to rest beside a hole that stays still, among some Targets. */
function settle(objects: SimulationState['objects']) {
  const path = new CompanionPath(['box']);
  const state = moment({ objects });
  let at = path.advance(state, state.hole, 1 / 60, LANDSCAPE);
  for (let frame = 0; frame < 180; frame += 1) at = path.advance(state, state.hole, 1 / 60, LANDSCAPE);
  return at;
}

test('playing with the Avatar gives exactly the same results as playing without it', () => {
  const level = parseLevel(cubes([[0, -4], [2, -6], [-3, -3], [5, 1], [-4, 4], [1, 7]], 12));
  const play = (withAvatar: boolean) => {
    const game = new Game(physics, level, SILENT);
    const path = withAvatar ? new CompanionPath(level.targets) : null;
    const states: string[] = [];
    let seen = game.state;
    for (let frame = 0; frame < 14 * 60; frame += 1) {
      if (frame % 45 === 0) game.steering.drag(Math.sin(frame) * 3, Math.cos(frame * 1.3) * 3);
      game.advance(1 / 60);
      if (path) {
        path.advance(game.state, holeBetween(game.state.previousHole, game.state.hole, game.between), 1 / 60, LANDSCAPE);
        reactionTo(seen, game.state);
        seen = game.state;
      }
      states.push(JSON.stringify(game.state));
    }
    game.free();
    return states;
  };

  const without = play(false);

  expect(without.at(-1)).toContain('"phase":"swallowed"');
  expect(play(true)).toEqual(without);
});

describe('beside the hole', () => {
  test.each([['a wide', LANDSCAPE], ['an upright', PORTRAIT]])('it never hides the opening on %s screen, however large the hole is', (_, aspect) => {
    for (const radius of RADII) {
      const hole = { x: 0, z: 0, radius };
      for (let degrees = PLACES[0]; degrees <= PLACES.at(-1)!; degrees += 6) {
        const scale = avatarScale(radius, aspect);
        expect(hides(avatarBox(placeAt(hole, degrees, scale), scale), radius), `${degrees}° at ${radius} m`).toBeLessThan(0.02);
      }
    }
  });

  test('it keeps up as the hole dashes about, and is never over the opening or in front of it', () => {
    const path = new CompanionPath([]);
    for (let frame = 0; frame < 600; frame += 1) {
      const hole = { x: Math.sin(frame / 20) * 6, z: Math.cos(frame / 13) * 6, radius: 1 + frame / 200 };
      const at = path.advance(moment({ hole }), hole, 1 / 60, LANDSCAPE);
      expect(Math.hypot(at.x - hole.x, at.z - hole.z)).toBeGreaterThan(hole.radius);
      expect(Math.hypot(at.x - hole.x, at.z - hole.z)).toBeLessThan(hole.radius * 3.5);
      expect(at.z).toBeLessThanOrEqual(hole.z + 1e-6);
    }
  });

  test('it moves out of the way of a Target', () => {
    const usual = settle([]);
    // Right where it was going to be.
    const target = box([1, 1, 1], usual.x, usual.z - 0.3);

    const moved = settle([target]);

    const cover = (at: typeof usual) => covered({ left: target.position[0] - 0.5, right: target.position[0] + 0.5, top: target.position[2] * 0.82 - 0.7, bottom: target.position[2] * 0.82 + 0.1 }, avatarBox(at, at.scale));
    expect(cover(usual)).toBeGreaterThan(0.2);
    expect(cover(moved)).toBeLessThan(0.05);
    expect(moved.solidity).toBeGreaterThan(0.95);
  });

  test('it fades where Targets are all around', () => {
    const objects = PLACES.flatMap((degrees) => [1.8, 2.6, 3.4].map((away) => box([1.2, 1, 1.2], Math.cos((degrees * Math.PI) / 180) * away, -Math.sin((degrees * Math.PI) / 180) * away)));

    const at = settle(objects);

    expect(at.solidity).toBeLessThan(0.3);
    // It floats over what stands under it instead of passing through.
    expect(at.y).toBeGreaterThan(0.6);
  });

  test('it stays the same size on the screen while the hole grows, and is larger on an upright phone', () => {
    expect(avatarScale(4, LANDSCAPE) / avatarScale(1, LANDSCAPE)).toBeCloseTo(4 ** 0.85);
    expect(avatarScale(1, PORTRAIT)).toBeGreaterThan(avatarScale(1, LANDSCAPE));
  });
});

test.each([
  ['a growing Combo', { combo: { count: 3, multiplier: 2, left: 1 } }, 'happy', false],
  ['a new Tier', { tier: 2 }, 'celebrate', false],
  ['a Shrink', { shrinkLeft: 4 }, 'surprised', false],
  ['a clear', { result: 'cleared' }, 'celebrate', true],
  ['a failure', { result: 'failed' }, 'disappointed', true],
] as const)('it reacts to %s', (_, changes, gesture, held) => {
  expect(reactionTo(moment(), moment(changes))).toMatchObject({ gesture, held });
  expect(reactionTo(moment(changes), moment(changes))).toBeNull();
});
