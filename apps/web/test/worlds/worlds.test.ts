import type { Detail } from '@noshwick/models';
import { describe, expect, test } from 'vitest';
import { DEFAULT_LOOK, OUTFIT_NAMES } from '../../src/avatar/appearance.ts';
import { LEVELS } from '../../src/levels.ts';
import { ORDER, readCourses } from '../../src/progress/campaign.ts';
import { ACHIEVEMENTS } from '../../src/progress/achievements.ts';
import type { Memory } from '../../src/storage.ts';
import { findLost, Kept } from '../../src/worlds/kept.ts';
import { findAhead } from '../../src/worlds/next.ts';
import { CURRENT_URLS, FIRST_LEVEL, findPlayable, listEverything, listFiles, type NeededFile } from '../../src/worlds/worlds.ts';
import { clears } from '../progress/saves.ts';

const find = (id: string) => LEVELS.find((level) => level.id === id)!;
const urls = (id: string, quality: Detail) => listFiles(find(id), quality).map(({ url }) => url);
const sum = (files: readonly NeededFile[]) => files.reduce((total, { bytes }) => total + bytes, 0);
/** The parts of the Avatar that a look downloads. */
const parts = (look: Partial<typeof DEFAULT_LOOK>) => listFiles(find('city/1'), 'low', { ...DEFAULT_LOOK, ...look }).flatMap(({ url }) => /\/avatar\/built\/([a-z-]+)\//.exec(url)?.[1] ?? []).toSorted();

const COURSE = ORDER.slice(0, 18).map(({ id }) => id);
const ahead = (last: string | null, cleared: readonly string[] = [], everything = false) => findAhead(readCourses(clears(cleared), { everything }), last).map(({ id }) => id);

describe('the Levels that are fetched ahead', () => {
  test.each([
    ['the first two for a new player', null, [], ['city/1', 'farmyard/1']],
    ['the two after the one being played, in other Worlds', 'city/1', [], ['farmyard/1', 'school/1']],
    ['without those that are cleared', 'city/1', ['city/1', 'farmyard/1'], ['school/1', 'supermarket/1']],
    ['those that were left out, at the end of a Course', 'haunted-house/1', [], ['city/1', 'farmyard/1']],
    ['in the next Course once this one has none left', 'haunted-house/1', COURSE, ['city/2', 'farmyard/2']],
    ['the first two after an example', 'examples/first-steps', [], ['city/1', 'farmyard/1']],
    ['the first two if the last Level is gone', 'moon/1', [], ['city/1', 'farmyard/1']],
    ['none when all are cleared', 'city/1', ORDER.map(({ id }) => id), []],
  ])('are %s', (_, last, cleared, next) => {
    expect(ahead(last, cleared)).toEqual(next);
  });

  test('are never locked, unless everything is unlocked', () => {
    expect(ahead('city/2')).toEqual([]);
    expect(ahead('city/2', [], true)).toEqual(['farmyard/2', 'school/2']);
  });
});

describe('the files of a Level', () => {
  test('are the pack of its World and what it draws, and nothing that only another Level uses', () => {
    const first = urls('city/1', 'high');
    expect(first.filter((url) => url.endsWith('.levels'))).toEqual([find('city/1').pack]);
    expect(urls('city/2', 'high')).toContain(find('city/1').pack);
    expect(first.some((url) => url.includes('/taxi/high'))).toBe(true);
    expect(first.some((url) => url.includes('/skyscraper/'))).toBe(false);
    expect(urls('city/10', 'high').some((url) => url.includes('/skyscraper/high'))).toBe(true);
  });

  test('are all there for each lower quality too, so lowering it downloads nothing', () => {
    for (const { id } of LEVELS) {
      const models = (quality: Detail) => urls(id, quality).filter((url) => !url.includes('/avatar/'));
      expect(models('high')).toEqual(expect.arrayContaining(models('medium')));
      expect(models('medium')).toEqual(expect.arrayContaining(models('low')));
    }
  });

  test('all have a size, are part of this version and are needed unless they draw the Avatar', () => {
    for (const { url, bytes, optional } of listFiles(find('city/10'), 'medium')) {
      expect(bytes, url).toBeGreaterThan(0);
      expect(CURRENT_URLS.has(url), url).toBe(true);
      expect(optional ?? false, url).toBe(url.includes('/avatar/'));
    }
  });

  test('have the same address in every Level that shares them, so each is downloaded once', () => {
    const [one, two] = [urls('city/1', 'medium'), urls('school/1', 'medium')];
    const shared = one.filter((url) => two.includes(url) && !url.includes('/avatar/'));
    expect(shared.length).toBeGreaterThan(0);
  });

  test('that the first Level opens with are a small part of what it draws', () => {
    const files = listFiles(find(FIRST_LEVEL), 'medium');
    const basic = files.filter((file) => file.basic);
    expect(FIRST_LEVEL).toBe('city/1');
    expect(basic.every(({ url }) => url.endsWith('.levels') || url.includes('/low'))).toBe(true);
    expect(sum(basic)).toBeLessThan(sum(files) / 3);
  });

  test('include what the player\'s Avatar wears, and nothing else that it could wear', () => {
    expect(parts({})).toEqual(['body', 'hair-swept', 'wizard']);
    expect(parts({ hair: 'locs', beard: 'short', glasses: 'round', hearing: 'aid', outfit: 'viking' })).toEqual(['beard-short', 'body', 'glasses-round', 'hair-locs', 'hearing-aid', 'viking']);
    expect(parts({ hair: 'bald', outfit: null })).toEqual(['body']);
  });
});

describe('everything', () => {
  test('has each file that any Level, Outfit or achievement needs, once', () => {
    const all = listEverything('medium');
    const every = new Set(all.map(({ url }) => url));
    expect(every.size).toBe(all.length);
    for (const { id } of ORDER) for (const url of urls(id, 'medium')) expect(every.has(url), url).toBe(true);
    for (const outfit of OUTFIT_NAMES) expect(all.some(({ url }) => url.includes(`/avatar/built/${outfit}/medium`)), outfit).toBe(true);
    expect(all.filter(({ url }) => url.includes('/achievement-'))).toHaveLength(ACHIEVEMENTS.length);
    for (const { url, bytes } of all) expect(bytes, url).toBeGreaterThan(0);
  });

  test('is larger at a higher quality', () => {
    const [high, medium, low] = (['high', 'medium', 'low'] as const).map((quality) => sum(listEverything(quality))) as [number, number, number];
    expect(high).toBeGreaterThan(medium);
    expect(medium).toBeGreaterThan(low);
  });
});

test('a Level can be played with only its pack and the simplest version of its models', () => {
  const low = listFiles(find('farmyard/2'), 'medium').filter(({ basic }) => basic).map(({ url }) => url);
  expect(low.length).toBeLessThan(listFiles(find('farmyard/2'), 'medium').length);
  expect(findPlayable(new Set(low)).has('farmyard/2')).toBe(true);
  expect(findPlayable(new Set(low)).has('farmyard/10')).toBe(false);
  expect(findPlayable(new Set(low.slice(1))).has('farmyard/2')).toBe(false);
});

function createKept(): Kept {
  const values = new Map<string, string>();
  return new Kept(() => ({ getItem: (key) => values.get(key) ?? null, setItem: (key, value) => void values.set(key, value), removeItem: (key) => void values.delete(key) }) satisfies Memory);
}

describe('what has to be downloaded again', () => {
  const everything = listEverything('low');
  const all = new Set(everything.map(({ url }) => url));

  test('is nothing for whoever has downloaded nothing, or still has it', () => {
    const kept = createKept();
    expect(findLost(kept.read(), 'low', everything, new Set())).toBeNull();
    kept.addLevel('city/1');
    expect(findLost(kept.read(), 'low', everything, new Set(urls('city/1', 'low')))).toBeNull();
  });

  test('is each Level that can no longer be played', () => {
    const kept = createKept();
    for (const id of ['city/1', 'city/1', 'farmyard/1', 'moon/1']) kept.addLevel(id);
    expect(findLost(kept.read(), 'low', everything, new Set(urls('city/1', 'low')))).toEqual({ type: 'levels', count: 1 });
  });

  test('is anything at all for whoever had everything, at the quality that they had it', () => {
    const kept = createKept();
    kept.addEverything('low');
    expect(findLost(kept.read(), 'low', everything, all)).toBeNull();
    const without = new Set([...all].filter((url) => !url.includes('/wizard/')));
    expect(findLost(kept.read(), 'low', everything, without)).toEqual({ type: 'everything' });
    // At another quality it never was complete, and every Level can still be played.
    expect(findLost(kept.read(), 'medium', listEverything('medium'), without)).toBeNull();
  });

  test('is unknown where the browser keeps nothing, or something else is there', () => {
    const blocked = new Kept(() => { throw new Error('blocked'); });
    blocked.addLevel('city/1');
    expect(blocked.read()).toEqual({ levels: [], everything: null });
  });
});
