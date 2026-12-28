import { createPlayerLevel, type PlayerLevel } from '@noshwick/levels/player';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { bestOf, isProven, nameOf } from '../../src/my-levels/entry.ts';
import { readFromFile, writeLevelFile } from '../../src/my-levels/file.ts';
import { recordTo } from '../../src/my-levels/play.ts';
import { type LevelMemory, MOST_LEVELS, MyLevels } from '../../src/my-levels/store.ts';
import type { Run } from '../../src/play/run.ts';

/** Storage that can be full, or blocked altogether. */
function createMemory() {
  const items = new Map<string, string>();
  const memory = { room: Infinity, isBlocked: false };
  const check = () => {
    if (memory.isBlocked) throw new DOMException('Blocked', 'SecurityError');
  };
  const storage: LevelMemory = {
    get length() {
      check();
      return items.size;
    },
    key: (index) => [...items.keys()][index] ?? null,
    getItem: (key) => (check(), items.get(key) ?? null),
    setItem: (key, value) => {
      check();
      const others = [...items].filter(([each]) => each !== key).reduce((sum, [, each]) => sum + each.length, 0);
      if (others + value.length > memory.room) throw new DOMException('Full', 'QuotaExceededError');
      items.set(key, value);
    },
    removeItem: (key) => (check(), void items.delete(key)),
  };
  return { items, memory, open: () => new MyLevels(() => storage, { ask: async () => {} }) };
}

const LEVEL = createPlayerLevel('beach', [0, 0]);
const OTHER: PlayerLevel = { ...LEVEL, objects: [{ kind: 'crab', x: 3, z: 3, turn: 0 }] };
const names = (levels: MyLevels) => levels.getState().levels.map(nameOf);

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('keeping Levels', () => {
  test('every one has an entry of its own, and is there after the page is opened again', () => {
    const { items, open } = createMemory();
    const levels = open();
    const first = levels.create(LEVEL)!;
    levels.create(OTHER, { name: '  For   Sam ' });
    levels.save(first, OTHER);

    expect(items.size).toBe(2);
    expect(open().getState()).toEqual(levels.getState());
    expect(names(open())).toEqual(['For Sam', 'Big Adventure']);
    expect(open().find(first.id)!.level).toEqual(OTHER);
  });

  test('one that is damaged stays as it is, and the others are not affected', () => {
    const { items, open } = createMemory();
    const levels = open();
    const [first, , third] = [levels.create(LEVEL, { name: 'One' })!, levels.create(LEVEL, { name: 'Two' })!, levels.create(LEVEL, { name: 'Three' })!];
    items.set(`noshwick.my-level.${first.id}`, '{"name":"One","level":{"ver');
    items.set(`noshwick.my-level.${third.id}`, JSON.stringify({ ...third, level: { ...third.level, version: 99 } }));

    const again = open();
    expect(names(again)).toEqual(['Two']);
    expect(again.getState().unreadable).toBe(2);
    expect(items.get(`noshwick.my-level.${first.id}`)).toBe('{"name":"One","level":{"ver');
  });

  test('there can be 50', () => {
    const { open } = createMemory();
    const levels = open();
    for (let count = 0; count < MOST_LEVELS; count += 1) {
      expect(levels.isFull).toBe(false);
      expect(levels.create(LEVEL)).toBeDefined();
    }
    expect(levels.isFull).toBe(true);
    expect(levels.create(LEVEL)).toBeUndefined();
    expect(levels.copy(levels.getState().levels[0]!.id, (name) => name)).toBeUndefined();
    expect(levels.getState().levels).toHaveLength(50);
    levels.delete(levels.getState().levels[0]!.id);
    expect(levels.create(LEVEL)).toBeDefined();
  });

  test('the same Level can be renamed, copied and deleted', () => {
    const { items, open } = createMemory();
    const levels = open();
    const { id } = levels.create(LEVEL)!;
    levels.record(id, LEVEL, { stars: 2, score: 700 });
    levels.rename(id, 'Mine');
    const copy = levels.copy(id, (name) => `${name} (copy)`)!;
    expect(copy).toMatchObject({ name: 'Mine (copy)', level: LEVEL, best: { stars: 2, score: 700 } });
    levels.save(copy, OTHER);
    expect(levels.find(id)!.level).toEqual(LEVEL);
    levels.delete(id);
    expect(names(levels)).toEqual(['Mine (copy)']);
    expect(items.size).toBe(1);
  });
});

describe('when the browser stores nothing', () => {
  test('a Level that no longer fits keeps its changes until the page is closed, and is stored once there is room', () => {
    const { memory, open } = createMemory();
    const levels = open();
    const entry = levels.create(LEVEL)!;
    const other = levels.create(LEVEL)!;
    memory.room = 0;
    levels.save(entry, OTHER);
    expect(levels.getState().unsaved).toEqual(new Set([entry.id]));
    expect(levels.find(entry.id)!.level).toEqual(OTHER);
    expect(open().find(entry.id)!.level).toEqual(LEVEL);

    memory.room = Infinity;
    levels.delete(other.id);
    expect(levels.getState().unsaved.size).toBe(0);
    expect(open().find(entry.id)!.level).toEqual(OTHER);
  });

  test('Levels can still be made and deleted where storage is blocked', () => {
    const { memory, open } = createMemory();
    memory.isBlocked = true;
    const levels = open();
    expect(levels.getState()).toEqual({ levels: [], unreadable: 0, unsaved: new Set() });
    const entry = levels.create(LEVEL)!;
    levels.save(entry, OTHER);
    expect(levels.find(entry.id)!.level).toEqual(OTHER);
    expect(levels.getState().unsaved).toEqual(new Set([entry.id]));
    levels.delete(entry.id);
    expect(levels.getState().levels).toEqual([]);
  });

  test('one that could not be deleted does not come back', () => {
    const { memory, open } = createMemory();
    const levels = open();
    const { id } = levels.create(LEVEL)!;
    memory.isBlocked = true;
    levels.delete(id);
    memory.isBlocked = false;
    levels.refresh();
    expect(levels.getState().levels).toEqual([]);
  });
});

describe('the best results', () => {
  test('the best Stars and the best Score are kept, each by itself', () => {
    const levels = createMemory().open();
    const { id } = levels.create(LEVEL)!;
    expect(levels.record(id, LEVEL, { stars: 3, score: 500 })).toBe(true);
    expect(levels.record(id, LEVEL, { stars: 1, score: 900 })).toBe(true);
    expect(levels.record(id, LEVEL, { stars: 2, score: 900 })).toBe(false);
    expect(bestOf(levels.find(id)!)).toMatchObject({ stars: 3, score: 900 });
  });

  test('they belong to the Level as it was, but not to its title', () => {
    const levels = createMemory().open();
    const entry = levels.create(LEVEL)!;
    levels.record(entry.id, LEVEL, { stars: 3, score: 500 });
    levels.save(entry, { ...LEVEL, title: [1, 1] });
    expect(bestOf(levels.find(entry.id)!)).toMatchObject({ stars: 3 });
    levels.save(entry, OTHER);
    expect(bestOf(levels.find(entry.id)!)).toBeNull();
    // It was being played while somebody changed it in another tab.
    levels.record(entry.id, LEVEL, { stars: 3, score: 9000 });
    expect(bestOf(levels.find(entry.id)!)).toBeNull();
    // Undone, it is the Level that was cleared.
    levels.save(entry, LEVEL);
    expect(bestOf(levels.find(entry.id)!)).toMatchObject({ score: 500 });
  });
});

describe('files', () => {
  test('Levels go to another device with their names and results, and replace nothing there', () => {
    const here = createMemory().open();
    const { id } = here.create(LEVEL, { name: 'For Sam' })!;
    here.record(id, LEVEL, { stars: 2, score: 700 });
    here.create(OTHER);
    const file = JSON.parse(JSON.stringify(here.getState().levels)) as unknown[];

    const there = createMemory().open();
    there.create(OTHER, { name: 'Already here' });
    expect(there.add(readFromFile(file))).toBe(0);
    expect(names(there).toSorted()).toEqual(['Already here', 'Big Adventure', 'For Sam']);
    expect(there.find(id)!.best).toMatchObject({ stars: 2 });

    // Once more changes nothing, and one that has been changed since is kept as well.
    there.add(readFromFile(file));
    expect(there.getState().levels).toHaveLength(3);
    there.save(there.find(id)!, OTHER);
    there.add(readFromFile(file));
    expect(names(there).filter((name) => name === 'For Sam')).toHaveLength(2);
  });

  test('those that there is no room for are counted', () => {
    const levels = createMemory().open();
    for (let count = 1; count < MOST_LEVELS; count += 1) levels.create(LEVEL);
    const file = ['aaaaaaaa', 'bbbbbbbb', 'cccccccc'].map((id) => ({ id, name: id, level: OTHER }));
    expect(levels.add(readFromFile(file))).toBe(2);
    expect(levels.getState().levels).toHaveLength(50);
  });

  test('a Level that is damaged or from a newer version is refused', () => {
    expect(() => readFromFile([{ id: 'aaaaaaaa', level: { ...LEVEL, world: 'nowhere' } }])).toThrow(expect.objectContaining({ problem: 'damaged' }));
    expect(() => readFromFile([{ id: '../../oops', level: LEVEL }])).toThrow(expect.objectContaining({ problem: 'damaged' }));
    expect(() => readFromFile([null])).toThrow(expect.objectContaining({ problem: 'damaged' }));
    expect(() => readFromFile([{ id: 'aaaaaaaa', level: { ...LEVEL, version: 2 } }])).toThrow(expect.objectContaining({ problem: 'newer' }));
  });

  test('the file of one Level never has its private name', () => {
    const { level } = createMemory().open().create(LEVEL, { name: 'For Sam' })!;
    expect(JSON.parse(writeLevelFile(level))).toEqual({ game: 'noshwick', playerLevel: LEVEL });
    expect(writeLevelFile({ ...level, name: 'For Sam' } as PlayerLevel)).not.toContain('Sam');
  });
});

const CLEAR = { result: 'cleared', kinds: [], swallowed: 1, longestCombo: 1, powerUps: [], burns: 0, isSorting: false, mistakes: 0, found: 0, stars: 3, score: 500, timeLeft: 10, wave: 1, afterFailure: false } as const satisfies Run;

function play(run: Run) {
  const { open } = createMemory();
  const levels = open();
  const { id } = levels.create(OTHER)!;
  recordTo(levels, levels.find(id)!).record(run);
  return { levels, id, reopened: open() };
}

describe('sharing', () => {
  test('takes a clear without help, which is still known after the page is opened again', () => {
    const { reopened, id } = play(CLEAR);
    expect(isProven(reopened.find(id)!)).toBe(true);
  });

  test.each<[string, Partial<Run>]>([
    ['in Relaxed Mode', { timeLeft: null }],
    ['with a Power-up', { powerUps: ['magnet'] }],
    ['that failed', { result: 'failed', stars: 0 }],
  ])('is not for a play %s', (_, changes) => {
    const { levels, id } = play({ ...CLEAR, ...changes });
    expect(isProven(levels.find(id)!)).toBe(false);
  });

  test('needs another clear after any change but that of the title', () => {
    const { levels, id } = play(CLEAR);
    levels.save(levels.find(id)!, { ...OTHER, title: [3, 4] });
    expect(isProven(levels.find(id)!)).toBe(true);
    expect(isProven(levels.copy(id, (name) => name)!)).toBe(true);
    levels.save(levels.find(id)!, { ...OTHER, timeLimit: 100 });
    expect(isProven(levels.find(id)!)).toBe(false);
  });

  test('a clear of the Level as it was before a change proves nothing', () => {
    const { levels, id } = play({ ...CLEAR, timeLeft: null });
    const before = levels.find(id)!;
    levels.save(before, { ...OTHER, timeLimit: 100 });
    recordTo(levels, before).record(CLEAR);
    expect(isProven(levels.find(id)!)).toBe(false);
  });
});
