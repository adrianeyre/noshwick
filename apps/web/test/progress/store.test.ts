import { beforeEach, describe, expect, test, vi } from 'vitest';
import type { SaveDatabase } from '../../src/progress/database.ts';
import { NEW_SAVE, type Save } from '../../src/progress/save.ts';
import { type Change, Progress, type Signal } from '../../src/progress/store.ts';
import { PLAYED } from './saves.ts';

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

/** Works like the browser's: a change happens as a whole or not at all. */
class FakeDatabase implements SaveDatabase {
  stored: unknown;
  setAside: unknown[] = [];
  failsToRead = false;
  failsToWrite = false;

  constructor(stored?: unknown) {
    this.stored = stored;
  }

  async read(): Promise<unknown> {
    if (this.failsToRead) throw new Error('No reading');
    return structuredClone(this.stored);
  }

  async update<Result>(change: (stored: unknown) => Result): Promise<Result> {
    const result = change(structuredClone(this.stored));
    if (this.failsToWrite) throw new Error('The device is full');
    this.stored = structuredClone(result);
    return result;
  }

  async replace(save: unknown): Promise<void> {
    if (this.stored !== undefined) this.setAside.push(this.stored);
    this.stored = structuredClone(save);
  }
}

const earn = (coins: number): Change => (save) => ({ save: { ...save, coins: save.coins + coins }, rewards: [{ type: 'clear', coins }] });

async function open(database: SaveDatabase, signal: Signal | null = null): Promise<Progress> {
  const progress = new Progress(database, signal);
  await progress.load();
  return progress;
}

const saveOf = (progress: Progress): Save => {
  const state = progress.getState();
  if (state.phase !== 'ready') throw new Error(state.phase);
  return state.save;
};

describe('progress', () => {
  test('starts from nothing, and stores nothing until something changes', async () => {
    const database = new FakeDatabase();
    const progress = await open(database);
    expect(saveOf(progress)).toEqual(NEW_SAVE);
    expect(database.stored).toBeUndefined();
  });

  test('changes at once, and is still there after closing and opening', async () => {
    const database = new FakeDatabase(PLAYED);
    const progress = await open(database);
    expect(progress.change(earn(20))).toEqual([{ type: 'clear', coins: 20 }]);
    expect(saveOf(progress).coins).toBe(65);
    await progress.settle();
    expect(saveOf(await open(database))).toEqual({ ...PLAYED, coins: 65 });
  });

  test('closing the page before a change is stored leaves the save as it was', async () => {
    const database = new FakeDatabase(PLAYED);
    const progress = await open(database);
    progress.change(earn(20));
    // Nothing waits for it, as when the page goes away.
    expect(database.stored).toEqual(PLAYED);
    expect(saveOf(await open(new FakeDatabase(structuredClone(database.stored))))).toEqual(PLAYED);
  });

  test('of two tabs is added up, whichever stores first', async () => {
    const database = new FakeDatabase(PLAYED);
    const heard: (() => void)[] = [];
    const signal = (): Signal => ({ send: () => heard.forEach((tell) => tell()), listen: (tell) => void heard.push(tell) });
    const [one, two] = [await open(database, signal()), await open(database, signal())];
    one.change(earn(10));
    two.change(earn(5));
    two.change(earn(1));
    await Promise.all([one.settle(), two.settle()]);
    await Promise.all([one.settle(), two.settle()]);
    expect((database.stored as Save).coins).toBe(61);
    expect(saveOf(one).coins).toBe(61);
    expect(saveOf(two).coins).toBe(61);
  });

  test('that did not change is not stored', async () => {
    const database = new FakeDatabase(PLAYED);
    const update = vi.spyOn(database, 'update');
    const progress = await open(database);
    expect(progress.change((save) => ({ save, rewards: [] }))).toEqual([]);
    await progress.settle();
    expect(update).not.toHaveBeenCalled();
  });
});

describe('a save that cannot be read', () => {
  test.each<['damaged' | 'newer', unknown]>([
    ['damaged', { version: 1, coins: 'lots' }],
    ['newer', { ...PLAYED, version: 99 }],
  ])('is reported as %s, and stays as it is', async (problem, stored) => {
    const database = new FakeDatabase(stored);
    const progress = await open(database);
    expect(progress.getState()).toEqual({ phase: 'unreadable', problem, stored });
    progress.change(earn(20));
    await progress.settle();
    expect(database.stored).toEqual(stored);
  });

  test('is set aside, and not deleted, when the player starts again', async () => {
    const database = new FakeDatabase('broken');
    const progress = await open(database);
    await progress.replace(NEW_SAVE);
    expect(saveOf(progress)).toEqual(NEW_SAVE);
    expect(database.setAside).toEqual(['broken']);
  });

  test('is also found when it breaks while the game is open', async () => {
    const database = new FakeDatabase(PLAYED);
    const progress = await open(database);
    database.stored = { version: 5 };
    progress.change(earn(1));
    await progress.settle();
    expect(progress.getState()).toMatchObject({ phase: 'unreadable', problem: 'newer' });
    expect(database.stored).toEqual({ version: 5 });
  });
});

describe('a browser that does not let the game save', () => {
  test('is reported while the game goes on, and everything is stored once it can be', async () => {
    const database = new FakeDatabase(PLAYED);
    const progress = await open(database);
    database.failsToWrite = true;
    progress.change(earn(20));
    await progress.settle();
    expect(progress.getState()).toEqual({ phase: 'ready', isKept: false, save: { ...PLAYED, coins: 65 } });
    expect(database.stored).toEqual(PLAYED);

    database.failsToWrite = false;
    progress.change(earn(1));
    await progress.settle();
    expect(progress.getState()).toEqual({ phase: 'ready', isKept: true, save: { ...PLAYED, coins: 66 } });
    expect(database.stored).toEqual({ ...PLAYED, coins: 66 });
  });

  test('is never written to if it could not be read, because there may be progress', async () => {
    const database = new FakeDatabase(PLAYED);
    database.failsToRead = true;
    const progress = await open(database);
    progress.change(earn(20));
    await progress.settle();
    expect(progress.getState()).toEqual({ phase: 'ready', isKept: false, save: { ...NEW_SAVE, coins: 20 } });
    expect(database.stored).toEqual(PLAYED);
  });
});
