import { type InstancedMesh, Matrix4, type Mesh, Vector3 } from 'three';
import { afterEach, describe, expect, test } from 'vitest';
import { loadPhysics, parseLevel, type LevelDraft } from '@noshwick/simulation';
import { Game } from '../src/play/game.ts';
import { arrowsOf, findTide, Floating, layOutWater, TideWater } from '../src/play/tide.ts';
import { SILENT } from './scene.ts';

const physics = await loadPhysics();
const games: Game[] = [];
afterEach(() => games.splice(0).forEach((game) => game.free()));

const base: LevelDraft = {
  version: 1, world: 'testing ground', seed: 1, timeLimit: 90, tierMass: [],
  objects: { barrel: { shape: 'cylinder', size: [1, 1, 1], material: 'wood' }, crate: { shape: 'box', size: [1, 1, 1], material: 'wood' } },
  targets: ['crate'],
  mechanics: [{ type: 'tide', water: [{ x: 0, z: -10, width: 30, depth: 10 }], runs: 5, slack: 1, warning: 2 }],
  layout: { width: 40, depth: 40, placements: [{ kind: 'barrel', x: 0, z: -10 }, { kind: 'crate', x: 12, z: 8 }] },
};

function open(still = false) {
  const heard: string[] = [];
  const game = new Game(physics, parseLevel(base), { ...SILENT, turnTide: () => heard.push('tide') });
  games.push(game);
  const water = new TideWater(game.level, game.state, still);
  const play = (seconds: number) => {
    for (let frame = 0; frame < seconds * 60; frame += 1) {
      game.advance(1 / 60);
      water.draw(game.state, game.state.hole, 1, 1 / 60);
    }
  };
  return { game, water, heard, play };
}

describe('the water', () => {
  const pool = { x: 0, z: 0, width: 10, depth: 6 };

  test('has a bank on every side', () => {
    const { sheets, banks } = layOutWater([pool], 40, 40);
    expect(sheets).toEqual([pool]);
    expect(banks.toSorted()).toEqual([[-5, -3, 5, -3], [-5, 3, 5, 3], [-5, -3, -5, 3], [5, -3, 5, 3]].toSorted());
  });

  test('has none at the edge of the Level, where the sea goes on, and does not reach beyond it', () => {
    const { sheets, banks } = layOutWater([{ x: 0, z: -18, width: 60, depth: 10 }], 40, 40);
    expect(sheets).toEqual([{ x: 0, z: -16.5, width: 40, depth: 7 }]);
    expect(banks).toEqual([[-20, -13, 20, -13]]);
  });

  test('is one where two stretches touch or overlap, without being drawn twice', () => {
    const { sheets, banks } = layOutWater([pool, { x: 7, z: 2, width: 8, depth: 10 }], 40, 40);
    // The first is 60, the second 80, and they share 2 by 6.
    expect(sheets.reduce((sum, { width, depth }) => sum + width * depth, 0)).toBeCloseTo(60 + 80 - 12);
    const inside = banks.filter(([x, z, toX, toZ]) => {
      const [midX, midZ] = [(x + toX) / 2, (z + toZ) / 2];
      return midX > 3 && midX < 5 && midZ > -3 && midZ < 3;
    });
    expect(inside).toEqual([]);
  });
});

test('only a Level with a tide has any of this', () => {
  expect(findTide(parseLevel(base))).toMatchObject({ runs: 5 });
  expect(findTide({ mechanics: [] })).toBeNull();
  const water = new TideWater({ ...parseLevel(base), mechanics: [] }, { objects: [] }, false);
  expect(water.group.children).toHaveLength(0);
  water.dispose();
});

test('arrows show the way that the tide runs, and before it turns those of the other way take over', () => {
  for (const still of [true, false]) {
    expect(arrowsOf({ strength: 0, turning: 0 }, 0, still)).toEqual({ now: 1, next: 0 });
    expect(arrowsOf({ strength: 1, turning: 0 }, 5, still)).toEqual({ now: 1, next: 0 });
    for (const time of [0, 0.2, 0.4, 0.6]) {
      const { now, next } = arrowsOf({ strength: 1, turning: 2 }, time, still);
      expect(now).toBeGreaterThan(0);
      expect(next).toBeGreaterThan(0.4);
      expect(arrowsOf({ strength: 0, turning: 1 }, time, still).now).toBe(0);
    }
  }
});

describe.each([['with motion', false], ['for players who prefer less motion', true]])('what floats, %s', (_, still) => {
  test('lies in the water, and stands on the dock again when it leaves', () => {
    const floating = new Floating(2, still);
    const tide = { x: 1, z: 0, strength: 1, turning: 0, afloat: [1] };
    floating.advance({ tide }, 0);
    expect(floating.of(0, 1, 0)).toBeNull();
    expect(floating.of(1, 1, 0)!.down).toBeGreaterThan(0.05);
    // Never so deep that it looks sunk.
    for (let frame = 0; frame < 600; frame += 1) {
      floating.advance({ tide }, 1 / 60);
      const { down, leanX, leanZ } = floating.of(1, 5, 1 / 60)!;
      expect(down).toBeLessThan(0.36);
      expect(Math.abs(leanX) + Math.abs(leanZ)).toBeLessThan(still ? 1e-9 : 0.05);
    }
    for (let frame = 0; frame < 120; frame += 1) {
      floating.advance({ tide: { ...tide, afloat: [] } }, 1 / 60);
      floating.of(1, 5, 1 / 60);
    }
    expect(floating.of(1, 5, 1 / 60)).toBeNull();
  });

  test('has foam around it that goes with it', () => {
    const { game, water, play } = open(still);
    const foam = water.group.children[2] as InstancedMesh;
    const placeOf = () => {
      const matrix = new Matrix4();
      foam.getMatrixAt(0, matrix);
      return new Vector3().setFromMatrixPosition(matrix);
    };
    play(0.1);
    expect(foam.count).toBe(1);
    const { x } = placeOf();
    game.steering.drag(0, 0.001);
    play(3);
    expect(placeOf().x).toBeGreaterThan(x + 1.5);
    expect(water.group.children.slice(0, 2).every((mesh) => (mesh as Mesh).geometry.getAttribute('position').count > 0)).toBe(true);
  });
});

test('the player hears and reads that the tide is about to turn, once for each turn', () => {
  const { game, heard, play } = open();
  game.steering.drag(0, 0.001);
  play(2.8);
  expect(heard).toEqual([]);
  expect(game.getStatus().turning).toBe(false);
  play(0.5);
  expect(heard).toEqual(['tide']);
  expect(game.getStatus().turning).toBe(true);
  play(3);
  expect(game.getStatus().turning).toBe(false);
  play(3);
  expect(heard).toEqual(['tide', 'tide']);
});
