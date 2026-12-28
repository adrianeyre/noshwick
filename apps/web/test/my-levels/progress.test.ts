import { checkPlayerLevel } from '@noshwick/levels/player-check';
import { STARTERS } from '@noshwick/levels/starters';
import { loadPhysics } from '@noshwick/simulation';
import { expect, test, vi } from 'vitest';
import { bestOf } from '../../src/my-levels/entry.ts';
import { recordTo } from '../../src/my-levels/play.ts';
import { MyLevels } from '../../src/my-levels/store.ts';
import { Game } from '../../src/play/game.ts';
import { getProgress, Progress } from '../../src/progress/store.ts';
import { PLAYED } from '../progress/saves.ts';
import { SILENT } from '../scene.ts';

const stored = vi.hoisted(() => ({ value: undefined as unknown }));
// The player's own progress, as everything in the app would find it, but without a browser to store it in.
vi.mock('../../src/progress/store.ts', async (load) => {
  const store = await load<typeof import('../../src/progress/store.ts')>();
  const database = { read: async () => stored.value, update: async (change: (value: unknown) => unknown) => (stored.value = change(stored.value)) };
  const progress = new store.Progress(database as unknown as ConstructorParameters<typeof store.Progress>[0]);
  return { ...store, getProgress: () => progress };
});

test('a clear of a Player Level keeps its best Stars and Score, and leaves the player’s progress as it was', { timeout: 60_000 }, async () => {
  stored.value = structuredClone(PLAYED);
  await getProgress().load();
  const before = JSON.stringify(getProgress().getState());
  expect(getProgress()).toBeInstanceOf(Progress);
  expect(before).toContain('coins');

  const items = new Map<string, string>();
  const memory = { get length() { return items.size; }, key: (index: number) => [...items.keys()][index] ?? null, getItem: (key: string) => items.get(key) ?? null, setItem: (key: string, value: string) => void items.set(key, value), removeItem: (key: string) => void items.delete(key) };
  const levels = new MyLevels(() => memory, { ask: async () => {} });
  const { id } = levels.create(STARTERS['city']!)!;
  const other = levels.create(STARTERS['city']!)!;
  const entry = levels.find(id)!;

  // The Bot plays it, and the results are counted as a player's are.
  const game = new Game(await loadPhysics(), checkPlayerLevel(entry.level).file!, SILENT, { botSeed: 1, recorder: recordTo(levels, entry) });
  for (let second = 0; second < 60 && game.getStatus().phase !== 'cleared'; second += 1) for (let frame = 0; frame < 30; frame += 1) game.advance(1 / 30);
  const { phase, stars, score } = game.getStatus();
  game.free();

  expect(phase).toBe('cleared');
  expect(bestOf(levels.find(id)!)).toMatchObject({ stars, score });
  expect(bestOf(levels.find(other.id)!)).toBeNull();
  await getProgress().settle();
  expect(JSON.stringify(getProgress().getState())).toBe(before);
  expect(stored.value).toEqual(PLAYED);
  expect([...items.keys()].every((key) => key.startsWith('noshwick.my-level.'))).toBe(true);
});
