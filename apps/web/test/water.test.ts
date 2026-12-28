import { type InstancedMesh, Matrix4, Vector3 } from 'three';
import { afterEach, describe, expect, test } from 'vitest';
import { loadPhysics, parseLevel, type LevelDraft } from '@noshwick/simulation';
import { Game } from '../src/play/game.ts';
import { dropAt, findSprinklers, WaterJets } from '../src/play/water.ts';
import { SILENT } from './scene.ts';

const physics = await loadPhysics();
const games: Game[] = [];
afterEach(() => games.splice(0).forEach((game) => game.free()));

const base: LevelDraft = {
  version: 1, world: 'testing ground', seed: 1, timeLimit: 90, tierMass: [],
  objects: { hose: { shape: 'cylinder', size: [2, 1, 2], material: 'metal' }, crate: { shape: 'box', size: [1, 1, 1], material: 'wood' } },
  targets: ['crate'],
  mechanics: [{ type: 'sprinkler', kinds: ['hose'], reach: 8, jets: 2, on: 2, off: 3 }],
  // The second one is too far away to be heard.
  layout: { width: 80, depth: 80, placements: [{ kind: 'hose', x: 0, z: -4, turn: 90 }, { kind: 'hose', x: 32, z: 32 }, { kind: 'crate', x: 20, z: 0 }] },
};

function open(still = false) {
  const heard: string[] = [];
  const game = new Game(physics, parseLevel(base), { ...SILENT, spray: () => heard.push('spray') });
  games.push(game);
  const water = new WaterJets(game.level, game.state, still);
  const [ground, strips, drops] = water.group.children as [InstancedMesh, InstancedMesh, InstancedMesh];
  const play = (seconds: number) => {
    for (let frame = 0; frame < seconds * 60; frame += 1) {
      game.advance(1 / 60);
      water.draw(game.state, game.state.hole, 1, 1 / 60);
    }
  };
  return { game, water, ground, strips, drops, heard, play };
}

function placeOf(mesh: InstancedMesh, index: number): Vector3 {
  const matrix = new Matrix4();
  mesh.getMatrixAt(index, matrix);
  return new Vector3().setFromMatrixPosition(matrix);
}

test('only the kinds that the Level names spray water', () => {
  expect([...findSprinklers(parseLevel(base)).keys()]).toEqual(['hose']);
  expect(findSprinklers({ mechanics: [] }).size).toBe(0);
});

test('a drop leaves the nozzle, rises, and lands at the end of the jet', () => {
  expect(dropAt(0, 8, 0.8)).toEqual({ along: 0, up: 0.8 });
  expect(dropAt(0.4, 8, 0.8).up).toBeGreaterThan(0.8);
  expect(dropAt(1, 8, 0.8)).toEqual({ along: 8, up: 0 });
});

describe.each([['with motion', false], ['for players who prefer less motion', true]])('the water, %s', (_, still) => {
  test('shows the ground that it will cover before it ever comes on', () => {
    const { ground, strips, drops, play } = open(still);
    play(0.1);
    expect([ground.count, strips.count, drops.count]).toEqual([2, 0, 0]);
  });

  test('is drawn while it is on, along the way that it pushes, and spills over while it gurgles', () => {
    const { game, ground, strips, drops, play } = open(still);
    game.steering.drag(0, 0.001);
    play(1);
    expect([ground.count, strips.count]).toEqual([2, 4]);
    const many = drops.count;
    expect(many).toBeGreaterThan(100);
    // The first jet goes east, the way that its sprinkler is turned, and the other goes west.
    expect(placeOf(strips, 0).x).toBeCloseTo(4, 0);
    expect(placeOf(strips, 0).z).toBeCloseTo(-4, 1);
    expect(placeOf(strips, 1).x).toBeCloseTo(-4, 0);

    play(1.5);
    expect([strips.count, drops.count]).toEqual([0, 0]);
    play(2);
    expect(strips.count).toBe(0);
    expect(drops.count).toBeGreaterThan(0);
    expect(drops.count).toBeLessThan(many / 4);
  });
});

test('water is heard when it comes on nearby, and not from far away', () => {
  const { game, heard, play } = open();
  game.steering.drag(0, 0.001);
  play(4);
  expect(heard).toEqual(['spray']);
  play(2);
  expect(heard).toEqual(['spray', 'spray']);
});

test('a Level without sprinklers draws nothing for them', () => {
  const water = new WaterJets({ mechanics: [] }, { objects: [] }, false);
  expect(water.group.children).toHaveLength(0);
  water.dispose();
});
