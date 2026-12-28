import type { InstancedMesh } from 'three';
import { afterEach, describe, expect, test } from 'vitest';
import { loadPhysics, parseLevel, type HeatedObject } from '@noshwick/simulation';
import { Game } from '../src/play/game.ts';
import { findHotKinds, Glow, glowOf, HeatMarks } from '../src/play/heat.ts';
import { SILENT } from './scene.ts';

const physics = await loadPhysics();
const pan = { shape: 'box', size: [1.2, 0.6, 0.9], material: 'metal' };
const crate = { shape: 'box', size: [1, 1, 1], material: 'wood' };
const level = parseLevel({
  version: 1, world: 'testing ground', seed: 1, timeLimit: 90, tierMass: [], objects: { pan, crate }, targets: ['crate'],
  mechanics: [{ type: 'heat', kinds: ['pan'], first: 1, warning: 2, hot: 3, cool: 4, seconds: 2 }],
  // The second pan is too far away to be seen or heard.
  layout: { width: 60, depth: 60, placements: [{ kind: 'pan', x: 0, z: -1.3 }, { kind: 'pan', x: 25, z: 25 }, { kind: 'crate', x: 20, z: 0 }] },
});
const games: Game[] = [];
afterEach(() => games.splice(0).forEach((game) => game.free()));

const at = (phase: HeatedObject['phase'], share = 0.5): HeatedObject => ({ object: 0, phase, left: (1 - share) * 2, share });

describe('how strongly something glows', () => {
  test('is nothing while it is cool, some during the warning, and most while it is hot', () => {
    for (const still of [true, false]) {
      expect(glowOf(at('cool'), still)).toBe(0);
      expect(glowOf(at('warning'), still)).toBeGreaterThan(0);
      expect(glowOf(at('hot'), still)).toBeGreaterThan(glowOf(at('warning', 0.99), still));
    }
  });

  test('rises without pulses for players who prefer less motion', () => {
    const [still, pulsing] = [true, false].map((quiet) => [0, 0.2, 0.4, 0.6, 0.8, 1].map((share) => glowOf(at('warning', share), quiet)));
    expect(still).toEqual(still!.toSorted((a, b) => a - b));
    expect(pulsing).not.toEqual(pulsing!.toSorted((a, b) => a - b));
  });

  test('changes gradually, and dies away again', () => {
    const glow = new Glow(1, true);
    glow.advance({ heated: [at('hot')] }, 1 / 60);
    expect(glow.of(0)).toBeGreaterThan(0);
    expect(glow.of(0)).toBeLessThan(0.5);
    glow.advance({ heated: [at('hot')] }, 2);
    expect(glow.of(0)).toBeCloseTo(1, 2);
    glow.advance({ heated: [at('cool')] }, 2);
    expect(glow.of(0)).toBeCloseTo(0, 2);
  });
});

test('only the kinds that the Level names are hot', () => {
  expect([...findHotKinds(level)]).toEqual(['pan']);
  expect([...findHotKinds({ mechanics: [] })]).toEqual([]);
});

/** Plays one whole round of heat with the hole beside a pan, and returns what is seen and heard in each phase. */
function watch(still: boolean) {
  const heard: string[] = [];
  const note = (name: string) => () => heard.push(name);
  const game = new Game(physics, level, { ...SILENT, heatUp: note('heat'), sizzle: note('sizzle'), burn: note('burn') });
  games.push(game);
  const marks = new HeatMarks(level, game.state, still);
  const [rings, steam] = marks.group.children as [InstancedMesh, InstancedMesh];
  game.steering.drag(0, 0.001);
  const seen = new Map<string, { rings: number; steam: number; told: boolean; burnt: boolean }>();
  for (let frame = 0; frame < 60 * 9; frame += 1) {
    game.advance(1 / 60);
    marks.draw(game.state, game.state.hole, 1, 1 / 60);
    const { heating, burnt } = game.getStatus();
    seen.set(game.state.heated[0]!.phase, { rings: rings.count, steam: steam.count, told: heating, burnt });
  }
  marks.dispose();
  return { heard, seen };
}

describe.each([['with motion', false], ['for players who prefer less motion', true]])('something hot, %s', (_, still) => {
  const { heard, seen } = watch(still);

  test('is announced on the screen and by a sound, before it is hot', () => {
    expect(heard[0]).toBe('heat');
    expect(seen.get('warning')!.told).toBe(true);
    expect(seen.get('hot')!.told).toBe(false);
  });

  test('has a ring around it and steam above it, and more steam once it is hot', () => {
    expect(seen.get('warning')!.rings).toBe(2);
    expect(seen.get('warning')!.steam).toBeGreaterThan(0);
    expect(seen.get('hot')!.steam).toBeGreaterThan(seen.get('warning')!.steam);
    expect(seen.get('cool')).toMatchObject({ rings: 0, steam: 0, told: false });
  });

  test('is heard when it is hot, when it burns, and only when it is near', () => {
    expect(heard.filter((sound) => sound === 'heat')).toHaveLength(1);
    expect(heard).toContain('sizzle');
    expect(heard).toContain('burn');
    expect(seen.get('hot')!.burnt).toBe(true);
  });
});
