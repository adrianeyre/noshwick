import type { InstancedMesh, Mesh } from 'three';
import { afterEach, describe, expect, test } from 'vitest';
import { loadPhysics, parseLevel } from '@noshwick/simulation';
import { Cranes, jibTurn } from '../src/play/cranes.ts';
import { DropMarks } from '../src/play/drop-marks.ts';
import { Game } from '../src/play/game.ts';
import { SILENT } from './scene.ts';

const physics = await loadPhysics();
const pallet = { shape: 'box', size: [1.6, 1.4, 1.4], material: 'stone' };
const crate = { shape: 'box', size: [1, 1, 1], material: 'wood' };
/** A crane that lets a pallet go at a spot. */
const levelWith = (x: number) =>
  parseLevel({
    version: 1, world: 'testing ground', seed: 1, timeLimit: 90, tierMass: [], objects: { pallet, crate }, targets: ['crate'],
    mechanics: [{ type: 'crane', x: 8, z: -32, path: [[-4, -32], [-5, -3], [20, -3]], loads: ['pallet'], drops: [{ x, z: -3 }], first: 1, speed: 8, warning: 2 }],
    layout: { width: 60, depth: 60, placements: [{ kind: 'pallet', x, z: -3 }, { kind: 'crate', x: 20, z: 20 }] },
  });
const games: Game[] = [];
afterEach(() => games.splice(0).forEach((game) => game.free()));

describe('the way that a jib points', () => {
  const tower = { x: 2, z: -3 };

  test.each([['right', 8, -3, 0], ['away from the camera', 2, -9, Math.PI / 2], ['left', -4, -3, Math.PI], ['to the camera', 2, 3, -Math.PI / 2]])('to the %s', (_, x, z, turn) => {
    expect(jibTurn(tower, { x, z })).toBeCloseTo(turn);
  });
});

test('only a Level with a crane needs its models', () => {
  const [none, one] = [new Cranes({ mechanics: [] }), new Cranes(levelWith(0))];
  expect(none.parts).toEqual([]);
  expect(one.parts).toEqual(['crane tower', 'crane jib', 'crane trolley', 'crane hook']);
  for (const cranes of [none, one]) cranes.dispose();
});

/** Watches a crane bring its load, and returns what is seen and heard in each phase. */
function watch(x: number, still = false) {
  const level = levelWith(x);
  const heard: string[] = [];
  const game = new Game(physics, level, { ...SILENT, warnOfLoad: () => heard.push('load'), land: () => heard.push('thud') });
  games.push(game);
  const [cranes, marks] = [new Cranes(level), new DropMarks(level, still)];
  const [ropes] = cranes.group.children as [InstancedMesh];
  const [mark] = marks.group.children as [Mesh];
  game.steering.drag(0, 0.001);
  const seen = new Map<string, { ropes: number; mark: boolean; at: readonly number[]; told: boolean }>();
  for (let frame = 0; frame < 60 * 20; frame += 1) {
    game.advance(1 / 60);
    const { state } = game;
    cranes.draw({ state, between: 1, eye: [0, 11, 8], height: 800, quality: 'high', seconds: 1 / 60, elapsed: 1 / 60 });
    marks.draw(state, state.hole, 1 / 60);
    seen.set(state.cranes[0]!.phase, { ropes: ropes.count, mark: mark.visible, at: [mark.position.x, mark.position.z], told: game.getStatus().dropping });
  }
  cranes.dispose();
  marks.dispose();
  return { heard, seen, load: game.state.objects[0]! };
}

describe.each([['with motion', false], ['for players who prefer less motion', true]])('a crane, %s', (_, still) => {
  const { heard, seen, load } = watch(0, still);

  test('marks where its load will land, before it falls', () => {
    expect(seen.get('swinging')!.mark).toBe(true);
    expect(seen.get('warning')).toMatchObject({ mark: true, at: [0, -3], told: true });
    expect(seen.get('done')).toMatchObject({ mark: false, told: false });
    // It may still have been swinging a little.
    expect(Math.hypot(load.position[0], load.position[2] + 3)).toBeLessThan(0.3);
  });

  test('has two ropes, and four slings while something hangs from them', () => {
    expect(seen.get('swinging')!.ropes).toBe(6);
    expect(seen.get('warning')!.ropes).toBe(6);
    expect(seen.get('done')!.ropes).toBe(2);
  });

  test('is heard once as a warning, and again when the load lands', () => {
    expect(heard).toEqual(['load', 'thud']);
  });
});

test('a load that comes down far away is marked without a sound or a notice', () => {
  const { heard, seen } = watch(18);
  expect(seen.get('warning')).toMatchObject({ mark: true, told: false });
  expect(heard).toEqual([]);
});
