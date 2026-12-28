import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { Detail } from '@noshwick/models';
import { loadPhysics, parseLevel } from '@noshwick/simulation';
import { BoxGeometry, Group, type InstancedMesh, Matrix4, MeshStandardMaterial } from 'three';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { LoadedModel } from '../src/models/load.ts';
import { Cranes } from '../src/play/cranes.ts';
import { CrowdBatches } from '../src/play/crowds.ts';
import { chooseDetail, distanceTo, pixelsPerMetre } from '../src/play/detail.ts';
import { Game } from '../src/play/game.ts';
import { DetailLayers } from '../src/play/layers.ts';
import { chooseLooks, looksOf } from '../src/play/looks.ts';
import { ObjectBatches } from '../src/play/objects.ts';
import { SceneryBatches } from '../src/play/scenery.ts';
import { cameraDistance, cameraOffset } from '../src/play/view.ts';
import { PIXELS_FOR_HIGH } from '../src/quality/choose.ts';
import { cubes, SILENT } from './scene.ts';

const physics = await loadPhysics();
const DETAILS = ['high', 'medium', 'low'] as const;

function createModel(): LoadedModel {
  return { geometry: new BoxGeometry(), material: new MeshStandardMaterial(), tall: 1, size: [1, 1, 1], idle: undefined };
}

/** The detail beside the hole when it is smallest, on a screen so many pixels high. */
const closest = (pixels: number) => chooseDetail(pixelsPerMetre(distanceTo(cameraOffset(cameraDistance(1, 1.6)), 0, 0, 0, [0, 0, 0]), pixels), undefined, 'high');

function create(...names: Detail[]) {
  const group = new Group();
  const layers = new DetailLayers(group, 1);
  for (const name of names) layers.add(name, new BoxGeometry(), new MeshStandardMaterial());
  return { group, layers };
}

/** How many instances each layer draws, without outlines. */
const counts = (batches: ObjectBatches) => (batches.group.children as InstancedMesh[]).filter(({ renderOrder }) => renderOrder === 0).map(({ count }) => count);

function drawLevel(batches: ObjectBatches, game: Game, quality: Detail): void {
  const { hole } = game.state;
  const [x, y, z] = cameraOffset(cameraDistance(hole.radius, 1.6));
  batches.draw({ state: game.state, between: game.between, eye: [hole.x + x, y, hole.z + z], height: 800, quality, seconds: 1 / 60, elapsed: 1 / 60 });
}

const level = parseLevel(cubes([[0, -4], [2, -6], [-3, -3], [5, 1], [-4, 4], [1, 7], [-18, -18], [18, -18]], 12));

function createBatches(game: Game) {
  const batches = new ObjectBatches(chooseLooks(level), game.state.objects, false);
  for (const detail of DETAILS) batches.show('cube', detail, createModel());
  return batches;
}

/** Plays the Level in the same way each time, drawing it at some quality or not at all, and returns every state. */
function play(quality: ((frame: number) => Detail) | null): string[] {
  const game = new Game(physics, level, SILENT);
  const batches = quality && createBatches(game);
  const states: string[] = [];
  for (let frame = 0; frame < 14 * 60; frame += 1) {
    if (frame % 45 === 0) game.steering.drag(Math.sin(frame) * 3, Math.cos(frame * 1.3) * 3);
    game.advance(1 / 60);
    if (batches) drawLevel(batches, game, quality(frame));
    states.push(JSON.stringify(game.state));
  }
  game.free();
  return states;
}

/** Has the Bot play a World's Finale, with everything that moves or stands in it drawn at some quality or not at all. */
function playFinale(world: string, quality: ((frame: number) => Detail) | null) {
  const finale = parseLevel(JSON.parse(readFileSync(new URL(`../../../packages/levels/worlds/${world}/10.json`, import.meta.url), 'utf8')));
  const game = new Game(physics, finale, SILENT, { botSeed: 1 });
  const objects = new ObjectBatches(looksOf(finale), game.state.objects, false);
  const crowds = new CrowdBatches(finale, false);
  const cranes = new Cranes(finale);
  const scenery = new SceneryBatches(finale.layout.scenery, false);
  for (const detail of DETAILS) {
    for (const kind of Object.keys(finale.objects)) objects.show(kind, detail, createModel());
    for (const kind of crowds.kinds) crowds.show(kind, detail, createModel());
    for (const part of cranes.parts) cranes.show(part, detail, createModel());
    for (const kind of scenery.kinds) scenery.show(kind, detail, createModel());
  }
  const states = createHash('sha256');
  const seen = { people: false, load: false };
  for (let frame = 0; frame < 20 * 60; frame += 1) {
    game.advance(1 / 60);
    const { state, between } = game;
    if (quality) {
      const [x, y, z] = cameraOffset(cameraDistance(state.hole.radius, 1.6));
      const drawn = { state, between, eye: [state.hole.x + x, y, state.hole.z + z] as const, height: 800, quality: quality(frame), seconds: 1 / 60, elapsed: 1 / 60 };
      for (const each of [objects, crowds, cranes, scenery]) each.draw(drawn);
    }
    seen.people ||= state.people.length > 0;
    seen.load ||= state.cranes.some(({ load }) => load !== null);
    states.update(JSON.stringify(state));
  }
  for (const each of [objects, crowds, cranes, scenery]) each.dispose();
  game.free();
  return { states: states.digest('hex'), seen };
}

describe('the detail of an object', () => {
  test('falls with its distance, and never passes what the quality allows', () => {
    const found = DETAILS.map((best) => [5, 15, 20, 60].map((distance) => chooseDetail(pixelsPerMetre(distance, 1080), undefined, best)));
    expect(found).toEqual([
      ['high', 'high', 'medium', 'low'],
      ['medium', 'medium', 'medium', 'low'],
      ['low', 'low', 'low', 'low'],
    ]);
  });

  test('does not flicker on the line between two levels', () => {
    let detail = chooseDetail(91, undefined, 'high');
    for (const pixels of [89, 91, 88, 92, 85]) {
      detail = chooseDetail(pixels, detail, 'high');
      expect(detail).toBe('high');
    }
    detail = chooseDetail(75, detail, 'high');
    expect(detail).toBe('medium');
    for (const pixels of [89, 91, 95]) expect(chooseDetail(pixels, detail, 'high')).toBe('medium');
    expect(chooseDetail(110, detail, 'high')).toBe('high');
  });

  test('drops at once when the quality is lowered', () => {
    expect(chooseDetail(500, 'high', 'medium')).toBe('medium');
    expect(chooseDetail(500, 'medium', 'low')).toBe('low');
  });

  test('reaches high in the closest view on exactly the screens that ask for it', () => {
    expect(closest(PIXELS_FOR_HIGH + 5)).toBe('high');
    expect(closest(PIXELS_FOR_HIGH - 5)).toBe('medium');
  });
});

describe('changing from one level of detail to another', () => {
  const FRAME = 1 / 60;
  const matrix = new Matrix4();

  /** The parts of the pattern that each layer draws for the only instance, in order. */
  function draw(layers: DetailLayers, group: Group, wanted: Detail, solidity = 1, seconds = FRAME): [number, number][] {
    layers.begin(seconds);
    layers.place(0, matrix, wanted, solidity);
    layers.end();
    const shown = (group.children as InstancedMesh[]).filter(({ count }) => count > 0).map(({ geometry }) => geometry.getAttribute('shown'));
    return shown.map((each): [number, number] => [each.getX(0), each.getY(0)]).toSorted(([a], [b]) => a - b);
  }

  test.each([1, 0.25])('always covers the whole object once, so nothing pops, when it is %f solid', (solidity) => {
    const { group, layers } = create('high', 'medium', 'low');
    expect(draw(layers, group, 'low', solidity)).toEqual([[0, solidity]]);

    let both = 0;
    let last = 0;
    for (let frame = 0; frame < 60; frame += 1) {
      const parts = draw(layers, group, 'high', solidity);
      expect(parts[0]![0]).toBe(0);
      expect(parts.at(-1)![1]).toBe(solidity);
      if (parts.length === 2) {
        both += 1;
        expect(parts[0]![1]).toBe(parts[1]![0]);
        // A little at a time.
        expect(parts[0]![1] - last).toBeLessThan(0.05);
        last = parts[0]![1];
      }
    }
    expect(both).toBeGreaterThan(solidity === 1 ? 20 : 4);
    expect(draw(layers, group, 'high', solidity)).toEqual([[0, solidity]]);
    expect(layers.detailOf(0)).toBe('high');
  });

  test('finishes before it changes again', () => {
    const { group, layers } = create('high', 'medium', 'low');
    draw(layers, group, 'low');
    draw(layers, group, 'medium');
    for (let frame = 0; frame < 10; frame += 1) draw(layers, group, 'high');
    expect(layers.detailOf(0)).toBe('medium');
    for (let frame = 0; frame < 60; frame += 1) draw(layers, group, 'high');
    expect(layers.detailOf(0)).toBe('high');
  });

  test('uses the nearest detail that has arrived', () => {
    const { group, layers } = create('low');
    draw(layers, group, 'high');
    expect(layers.detailOf(0)).toBe('low');
    layers.add('medium', new BoxGeometry(), new MeshStandardMaterial());
    draw(layers, group, 'high');
    expect(layers.detailOf(0)).toBe('medium');
    const only = create('high');
    draw(only.layers, only.group, 'low');
    expect(only.layers.detailOf(0)).toBe('high');
  });
});

describe('drawing a Level', () => {
  // The patterns of simple shapes need a canvas, which can be an empty one here.
  beforeEach(() => vi.stubGlobal('document', { createElement: () => ({ getContext: () => null }) }));
  afterEach(() => vi.unstubAllGlobals());

  test('gives nearby objects more detail than distant ones', () => {
    const game = new Game(physics, level, SILENT);
    const batches = createBatches(game);
    drawLevel(batches, game, 'high');
    const [simple, high, medium, low] = counts(batches);
    expect(simple).toBe(0);
    expect(high! + medium!).toBeGreaterThan(0);
    expect(low).toBeGreaterThan(0);
    expect(high! + medium! + low!).toBe(8);
    game.free();
  });

  test('gives exactly the same results at every quality as without drawing', () => {
    const without = play(null);

    expect(without.at(-1)).toContain('"phase":"swallowed"');
    for (const detail of DETAILS) expect(play(() => detail)).toEqual(without);
    // Changing it all the time makes no difference either.
    expect(play((frame) => DETAILS[Math.floor(frame / 20) % 3]!)).toEqual(without);
  });

  const WORLDS = ['airport', 'bedroom', 'building-site', 'city', 'farmyard', 'garden', 'harbour', 'kitchen', 'school', 'supermarket'];

  test.each(WORLDS)('changes nothing that happens in the Finale of the %s', { timeout: 60_000 }, (world) => {
    const without = playFinale(world, null);

    expect(playFinale(world, (frame) => DETAILS[Math.floor(frame / 20) % 3]!)).toEqual(without);
    // Otherwise this would say nothing about drawing them.
    expect(without.seen).toEqual({ people: world === 'school', load: world === 'building-site' });
  });
});
