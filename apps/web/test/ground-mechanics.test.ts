import { type LevelDraft, loadPhysics, parseLevel } from '@noshwick/simulation';
import { type InstancedMesh, Matrix4, Uniform, Vector2, Vector3 } from 'three';
import { afterEach, describe, expect, test } from 'vitest';
import { readGroundMechanics } from '../src/drafts/draft.ts';
import { Belts, type Conveyor } from '../src/play/belts.ts';
import { Game } from '../src/play/game.ts';
import { findHaunted, floatsAt, Ghosts } from '../src/play/ghosts.ts';
import { groundOf } from '../src/play/ground.ts';
import { Streams } from '../src/play/streams.ts';
import { findWaves, Surf } from '../src/play/waves.ts';
import { box, SILENT } from './scene.ts';

const physics = await loadPhysics();
const games: Game[] = [];
afterEach(() => games.splice(0).forEach((game) => game.free()));

const shape = { hole: new Uniform(new Vector3()), edge: new Uniform(new Vector2(20, 20)) };
const levelWith = (mechanic: object) =>
  parseLevel({
    version: 1, world: 'testing ground', seed: 1, timeLimit: 90, tierMass: [],
    objects: { chair: { shape: 'box', size: [1, 2, 1], material: 'wood' }, crate: { shape: 'box', size: [1, 1, 1], material: 'wood' } }, targets: ['crate'],
    mechanics: [mechanic],
    layout: { width: 40, depth: 40, placements: [{ kind: 'chair', x: 0, z: -12 }, { kind: 'crate', x: 15, z: 15 }] },
  });

/** What the shader of something painted on the ground is given. */
function uniformsOf({ material }: { material: { onBeforeCompile: unknown } }): Record<string, Uniform<number>> {
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: '' };
  (material.onBeforeCompile as (shader: object) => void)(shader);
  return shader.uniforms;
}

test('ice is drawn as part of the ground, over the areas that were there', () => {
  const level = levelWith({ type: 'ice', ice: [{ x: 3, z: 4, width: 10, depth: 8 }] });
  expect(groundOf(level).areas.at(-1)).toEqual({ surface: 'ice', x: 3, z: 4, width: 10, depth: 8, turn: 0 });
  expect(groundOf({ ...level, mechanics: [] })).toBe(level.layout.ground);
});

test('each stream is drawn, and its water runs as fast as it takes light things', () => {
  const level = levelWith({ type: 'current', speed: 2, streams: [{ path: [[-10, 0], [10, 0]] }, { path: [[0, 5], [0, 15]] }] });
  const streams = new Streams(level.mechanics, shape);
  expect(streams.meshes).toHaveLength(2);
  streams.moveTo(3);
  expect(uniformsOf(streams.meshes[0]!)['travel']!.value).toBe(6);
  streams.dispose();
});

describe('waves', () => {
  const level = levelWith({ type: 'waves', shore: 8, reach: 20, first: 4, warning: 2 });
  const calm = { front: -12, coming: 0 };
  const open = (still = false) => {
    const surf = new Surf(level, shape, still);
    return { surf, seen: uniformsOf(surf.mesh!) };
  };

  test('are only drawn where there are some', () => {
    expect(findWaves(level)).toMatchObject({ shore: 8, reach: 20 });
    expect(new Surf({ ...level, mechanics: [] }, shape, false).mesh).toBeNull();
  });

  test('leave the sand damp for a while', () => {
    const { surf, seen } = open();
    surf.draw({ ...calm, front: -3 } as never, 0.1);
    expect([seen['front']!.value, seen['soaked']!.value, seen['dampness']!.value]).toEqual([-3, -3, 1]);
    surf.draw(calm as never, 4);
    expect(seen['soaked']!.value).toBe(-3);
    expect(seen['dampness']!.value).toBeLessThan(1);
    surf.draw(calm as never, 10);
    expect(seen['soaked']!.value).toBe(-12);
  });

  test('are heard and announced before they break, once for each', () => {
    const heard: string[] = [];
    const game = new Game(physics, level, { ...SILENT, breakWave: () => heard.push('wave') });
    games.push(game);
    const play = (seconds: number) => {
      for (let frame = 0; frame < seconds * 60; frame += 1) game.advance(1 / 60);
    };
    // The waves wait for the first drag.
    play(5);
    expect(heard).toEqual([]);
    game.steering.drag(0, 0.001);
    play(1.5);
    expect([heard.length, game.getStatus().breaking]).toEqual([0, false]);
    play(1);
    expect([heard.length, game.getStatus().breaking]).toEqual([1, true]);
    // It has not reached the shore yet, which is at z = -12.
    expect(game.state.waves).toMatchObject({ way: 0, front: -12, count: 0 });
    play(2.5);
    expect(game.state.waves).toMatchObject({ way: 1, count: 1 });
    expect([heard.length, game.getStatus().breaking]).toEqual([1, false]);
    play(11);
    expect(heard).toHaveLength(2);
  });

  test('come in from the horizon before they break', () => {
    const { surf, seen } = open();
    surf.draw({ ...calm, coming: 2 } as never, 0);
    expect(seen['swell']!.value).toBe(-24);
    surf.draw({ ...calm, coming: 0.001 } as never, 0);
    expect(seen['swell']!.value).toBeCloseTo(-12, 1);
    expect(seen['rising']!.value).toBe(1);
  });

  test('do not ripple for players who prefer less motion', () => {
    const { surf, seen } = open(true);
    surf.draw(calm as never, 5);
    expect(seen['time']!.value).toBe(0);
  });
});

/** A belt with its switch in the middle of the Level. */
const belt = (z: number): Conveyor => ({ type: 'conveyor', path: [[-8, z], [8, z]], speed: 1, closed: false, corner: 3, width: 2.4, switch: { x: 0, z: 0 } });

test('belts that share a switch have one plate, whose arrows turn with them', () => {
  const belts = new Belts([belt(-8), belt(8)], shape);
  expect(belts.meshes).toHaveLength(3);
  const plate = uniformsOf(belts.meshes[2]!);
  belts.moveTo(5, [{ mechanic: 0, isReversed: true, switched: 1 }, { mechanic: 1, isReversed: true, switched: 1 }]);
  expect([uniformsOf(belts.meshes[0]!)['way']!.value, uniformsOf(belts.meshes[1]!)['way']!.value, plate['turned']!.value]).toEqual([-1, -1, -1]);
  expect(plate['lit']!.value).toBe(1);
  belts.moveTo(6, [{ mechanic: 0, isReversed: true, switched: 1 }]);
  expect(plate['lit']!.value).toBe(0);
});

describe('ghosts', () => {
  const level = levelWith({ type: 'haunt', kinds: ['chair'], first: 0, warning: 1.5 });

  test('need their model only where there are some', () => {
    expect(new Ghosts(level, false).parts).toEqual(['ghost']);
    expect(new Ghosts({ mechanics: [] }, false).parts).toEqual([]);
  });

  test('float over the piece that they have, but never out of sight', () => {
    expect(floatsAt({ phase: 'warning' }, box([1, 2, 1], 0, 0))).toBeCloseTo(2.15);
    expect(floatsAt({ phase: 'moving' }, box([1, 9, 1], 0, 0))).toBe(3.4);
    expect(floatsAt({ phase: 'resting' }, undefined)).toBe(0.5);
  });

  test.each([false, true])('put a ring of light round a piece before they move it, and it trembles (still: %s)', (still) => {
    const game = new Game(physics, level, SILENT);
    games.push(game);
    const ghosts = new Ghosts(level, still);
    const rings = ghosts.group.children.at(-1) as InstancedMesh;
    game.steering.drag(0, 0.001);
    const seen = new Map<string, { rings: number; haunted: number }>();
    for (let frame = 0; frame < 60 * 12; frame += 1) {
      game.advance(1 / 60);
      const { state } = game;
      ghosts.draw({ state, between: 1, eye: [0, 11, 8], height: 800, quality: 'high', seconds: 1 / 60, elapsed: 1 / 60 });
      const { phase } = state.ghosts[0]!;
      if (phase === 'warning' && !seen.has(phase)) {
        const at = new Matrix4();
        rings.getMatrixAt(0, at);
        expect(new Vector3().setFromMatrixPosition(at).x).toBeCloseTo(state.objects[0]!.position[0]);
      }
      seen.set(phase, { rings: rings.count, haunted: findHaunted(state.ghosts).size });
    }
    expect(seen.get('warning')).toEqual({ rings: 1, haunted: 1 });
    expect(seen.get('moving')).toEqual({ rings: 0, haunted: 0 });
    ghosts.dispose();
  });
});

test('the editor draws ice, currents and waves once their settings are finished', () => {
  const mechanics = [
    { type: 'ice', ice: [{ x: 0, z: 0, width: 4, depth: 4 }] },
    { type: 'current', streams: [{ path: [[0, 0]] }] },
    { type: 'waves', shore: null, reach: 12 },
    { type: 'wind', direction: 0 },
  ] as unknown as LevelDraft['mechanics'];
  expect(readGroundMechanics({ mechanics } as LevelDraft)).toEqual([expect.objectContaining({ type: 'ice', ice: [{ x: 0, z: 0, width: 4, depth: 4, turn: 0 }] })]);
});
