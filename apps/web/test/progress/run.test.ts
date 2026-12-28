import { loadPhysics, parseLevel } from '@noshwick/simulation';
import { describe, expect, test, vi } from 'vitest';
import { COSMETICS } from '../../src/cosmetics/catalogue.ts';
import { EFFECT_EDGE, RIM_EDGE, RimEffect } from '../../src/cosmetics/rims.ts';
import { createSkin } from '../../src/cosmetics/skins.ts';
import { Trail } from '../../src/cosmetics/trails.ts';
import { Game } from '../../src/play/game.ts';
import { HoleMeshes, NOTHING_WORN, type Worn } from '../../src/play/hole.ts';
import type { Run } from '../../src/play/run.ts';
import { NEW_SAVE } from '../../src/progress/save.ts';
import { Progress } from '../../src/progress/store.ts';
import { Recorder } from '../../src/progress/recorder.ts';
import { cubes, SILENT } from '../scene.ts';
import city from '../../../../packages/levels/worlds/city/1.json' with { type: 'json' };
import sorting from '../../../../packages/levels/worlds/supermarket/5.json' with { type: 'json' };

const physics = await loadPhysics();

function follow(level: object, act: (game: Game) => void, seconds: number): { runs: Run[]; game: Game; starts: () => number } {
  const runs: Run[] = [];
  let starts = 0;
  const game = new Game(physics, parseLevel(level), SILENT, { recorder: { start: () => (starts += 1), record: (run) => runs.push(run) } });
  act(game);
  for (let frame = 0; frame < seconds * 60; frame += 1) game.advance(1 / 60);
  return { runs, game, starts: () => starts };
}

describe('what a play tells progress', () => {
  test('each swallow as it happens, and the clear', () => {
    // The hole opens beneath the first, and the second is a little way off.
    const { runs, game } = follow(cubes([[0, 0], [0, -4]]), ({ steering }) => steering.press('KeyW'), 4);
    expect(runs[0]).toMatchObject({ result: 'playing', kinds: ['cube'], swallowed: 1, longestCombo: 1, stars: 0, afterFailure: false, isSorting: false });
    expect(runs.at(-1)).toMatchObject({ result: 'cleared', kinds: ['cube'], swallowed: 2, stars: 3 });
    expect(runs.at(-1)!.score).toBe(game.state.score);
    expect(runs.filter(({ result }) => result === 'cleared')).toHaveLength(1);
    game.free();
  });

  test('that a clear follows a failure, but not a play after that', () => {
    const { runs, game, starts } = follow(cubes([[0, 0], [15, 15]], 1), ({ steering }) => steering.drag(0.1, 0), 2);
    expect(runs.at(-1)).toMatchObject({ result: 'failed', stars: 0, swallowed: 1 });
    game.restart();
    expect(starts()).toBe(1);
    for (let frame = 0; frame < 60; frame += 1) game.advance(1 / 60);
    expect(runs.at(-1)).toMatchObject({ result: 'playing', swallowed: 1, afterFailure: true });
    game.restart();
    for (let frame = 0; frame < 60; frame += 1) game.advance(1 / 60);
    expect(runs.at(-1)!.afterFailure).toBe(false);
    game.free();
  });

  test('which Levels have Sorting', () => {
    const { game, runs } = follow(sorting, ({ steering }) => steering.press('KeyW'), 8);
    expect(runs.length).toBeGreaterThan(0);
    expect(runs[0]!.isSorting).toBe(true);
    game.free();
  });
});

describe('recording a play', () => {
  test('gives rewards for this play only, and asks for protection after a clear and not before', async () => {
    const progress = new Progress({ read: async () => undefined, update: async (change) => change(undefined), replace: async () => {} });
    await progress.load();
    const ask = vi.fn(async () => {});
    const recorder = new Recorder({ type: 'level', level: 'city/1' }, progress, { ask }, () => new Date(2026, 11, 24));
    const base: Run = { result: 'playing', kinds: ['bench'], swallowed: 1, longestCombo: 1, powerUps: [], burns: 0, isSorting: false, mistakes: 0, found: 0, stars: 0, score: 1, timeLeft: 10, wave: 1, afterFailure: false };
    recorder.record(base);
    expect(ask).not.toHaveBeenCalled();
    recorder.record({ ...base, result: 'cleared', stars: 1, swallowed: 20 });
    expect(ask).toHaveBeenCalledOnce();
    expect(recorder.rewards.map(({ type }) => type)).toEqual(['clear', 'achievement']);
    recorder.start();
    expect(recorder.rewards).toEqual([]);
  });

  test('knows the best Score of a Daily Challenge and of Endless, and whether it is new', async () => {
    let stored: unknown;
    const progress = new Progress({ read: async () => stored, update: async (change) => { const result = change(stored); stored = result; return result; }, replace: async () => {} });
    await progress.load();
    const base: Run = { result: 'failed', kinds: ['bench'], swallowed: 1, longestCombo: 1, powerUps: [], burns: 0, isSorting: false, mistakes: 0, found: 0, stars: 0, score: 500, timeLeft: 0, wave: 3, afterFailure: false };
    const endless = new Recorder({ type: 'endless', world: 'city' }, progress, { ask: vi.fn() });
    expect(endless.best).toBeNull();
    endless.record(base);
    expect(endless.best).toEqual({ score: 500, isNew: true });
    endless.start();
    endless.record({ ...base, score: 400 });
    expect(endless.best).toEqual({ score: 500, isNew: false });
    expect(endless.rewards).toEqual([]);

    // Cleared after midnight, it still belongs to the date that it was opened for.
    const daily = new Recorder({ type: 'daily', date: '2026-12-24' }, progress, { ask: vi.fn() }, () => new Date(2026, 11, 25, 0, 5));
    daily.record({ ...base, result: 'cleared', stars: 1, score: 70 });
    expect(daily.best).toEqual({ score: 70, isNew: true });
    expect(daily.rewards).toEqual([{ type: 'daily', coins: 20 }]);
    await progress.settle();
    expect(stored).toMatchObject({ coins: 20, daily: { '2026-12-24': 70 }, days: ['2026-12-25'], endless: { city: { score: 500, wave: 3 } } });
  });
});

const wornOf = (id: string, slot: string): Worn => ({ ...NOTHING_WORN, [slot]: id });

describe('Cosmetics', () => {
  const outfits: readonly Worn[] = [NOTHING_WORN, ...COSMETICS.map(({ id, slot }) => wornOf(id, slot)), { skin: 'lava', trail: 'stardust', rim: 'rainbow' }];

  test('never change what happens in a Level', () => {
    const results = outfits.map((worn) => {
      const meshes = new HoleMeshes(worn, false);
      const game = new Game(physics, parseLevel(city), SILENT, { botSeed: 1 });
      for (let frame = 0; frame < 60 * 12; frame += 1) {
        game.advance(1 / 60);
        meshes.draw(game.state.hole, game.sinceSwallow, 1 / 60);
      }
      const result = JSON.stringify([game.state.tick, game.state.hole, game.state.score, game.state.objects.map(({ position, rotation, phase }) => [position, rotation, phase])]);
      game.free();
      meshes.dispose();
      return result;
    });
    expect(new Set(results).size).toBe(1);
  }, 120_000);

  test.each(COSMETICS.filter(({ slot }) => slot === 'skin').map(({ id }) => id))('the skin %s is darkest at the bottom, so that it looks like a hole', (id) => {
    const { data } = createSkin(id)!.texture.image as { data: Uint8Array };
    const brightness = (from: number, to: number) => {
      const part = data.slice(from * 512 * 4, to * 512 * 4).filter((_, index) => index % 4 !== 3);
      return part.reduce((sum, value) => sum + value, 0) / part.length;
    };
    // The first row is the bottom.
    expect(brightness(0, 64)).toBeLessThan(brightness(192, 256) * 0.6);
    expect(brightness(0, 16)).toBeLessThan(70);
  });

  test.each(COSMETICS.filter(({ slot }) => slot === 'rim').map(({ id }) => id))('the rim effect %s stays outside the rim, close to it and flat on the ground', (id) => {
    const effect = new RimEffect(id, false);
    const place = effect.mesh.geometry.getAttribute('position');
    const away = Array.from({ length: place.count }, (_, index) => Math.hypot(place.getX(index), place.getZ(index)));
    // A straight side between two points dips a little below the circle that they are on.
    expect(Math.min(...away)).toBeGreaterThan(RIM_EDGE - 0.005);
    expect(Math.max(...away)).toBeLessThanOrEqual(EFFECT_EDGE);
    // Nosh's tongue lies over it.
    expect(Math.max(...Array.from({ length: place.count }, (_, index) => place.getY(index)))).toBeLessThan(0.028);
    expect(effect.mesh.material.depthTest).toBe(true);
    effect.dispose();
  });

  test.each(COSMETICS.filter(({ slot }) => slot === 'trail').map(({ id }) => id))('the trail %s lies flat behind the hole, and never over its rim', (id) => {
    const trail = new Trail(id);
    trail.mesh.geometry.computeBoundingSphere();
    let most = 0;
    for (let frame = 0; frame < 240; frame += 1) {
      const angle = frame / 25;
      const hole = { x: Math.sin(angle) * 3, z: Math.sin(angle * 2) * 1.5, radius: 1 };
      trail.draw(hole, 1 / 60);
      most = Math.max(most, trail.mesh.count);
      const { array } = trail.mesh.instanceMatrix;
      for (let piece = 0; piece < trail.mesh.count; piece += 1) {
        const [size, x, y, z] = [Math.hypot(array[piece * 16]!, array[piece * 16 + 2]!), array[piece * 16 + 12]!, array[piece * 16 + 13]!, array[piece * 16 + 14]!];
        expect(Math.hypot(x - hole.x, z - hole.z) - size).toBeGreaterThan(RIM_EDGE);
        expect(y).toBeLessThan(0.05);
      }
    }
    expect(most).toBeGreaterThan(2);
    trail.dispose();
  });

  test('that this version does not know leave the hole as usual', () => {
    const meshes = new HoleMeshes({ skin: 'later', trail: 'later', rim: 'later' }, true);
    expect(meshes.group.children).toHaveLength(1);
    expect(NEW_SAVE.cosmetics.worn).toEqual(NOTHING_WORN);
  });
});
