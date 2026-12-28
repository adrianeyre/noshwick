import { createPlayerLevel } from '@noshwick/levels/player';
import { STARTERS } from '@noshwick/levels/starters';
import { describe, expect, test } from 'vitest';
import { folderOf, toEntry } from '../../src/my-levels/play.ts';
import { findOpenWorlds } from '../../src/my-levels/worlds.ts';
import { myLevelAddress, readMyLevel, readCourse } from '../../src/screens/address.ts';
import { isPlayable, listFiles } from '../../src/worlds/worlds.ts';
import { clears } from '../progress/saves.ts';

describe('the address of a Player Level', () => {
  test('says which one it is, and whether it is changed', () => {
    expect(readMyLevel(myLevelAddress('abcd1234'))).toEqual({ id: 'abcd1234', isEditing: false });
    expect(readMyLevel(myLevelAddress('abcd1234', true))).toEqual({ id: 'abcd1234', isEditing: true });
  });

  test('is no other address', () => {
    for (const address of ['', 'my-levels', 'my-levels/', 'my-levels/abcd1234/play', 'my-levels/../x', 'city/1']) expect(readMyLevel(address), address).toBeNull();
    expect(readCourse(myLevelAddress('abcd1234'))).toBeNull();
  });
});

describe('what a Player Level downloads', () => {
  test('is a model of everything in it, and no Levels', () => {
    for (const [world, level] of Object.entries(STARTERS)) {
      const files = listFiles(toEntry('abcd1234', level), 'low');
      expect(files.some(({ url }) => url.includes('/levels/')), world).toBe(false);
      expect(files.filter(({ basic }) => basic).length, world).toBeGreaterThanOrEqual(new Set(level.objects.map(({ kind }) => kind)).size);
    }
  });

  test('is all that it needs without a connection', () => {
    const entry = toEntry('abcd1234', STARTERS['city']!);
    const needed = listFiles(entry, 'low').filter(({ basic }) => basic).map(({ url }) => url);
    expect(isPlayable(entry, new Set(needed))).toBe(true);
    expect(isPlayable(entry, new Set(needed.slice(1)))).toBe(false);
    expect(isPlayable(toEntry('abcd1234', createPlayerLevel('city', [0, 0])), new Set())).toBe(true);
  });
});

test('Levels can be made in the Worlds with a cleared Level, in the order of the Map', () => {
  expect(findOpenWorlds(clears([]), false)).toEqual([]);
  expect(findOpenWorlds(clears(['haunted-house/3', 'city/1', 'city/2']), false)).toEqual(['city', 'haunted house']);
  expect(findOpenWorlds(clears([]), true)).toHaveLength(18);
  expect(findOpenWorlds(clears([]), true).map(folderOf)).toContain('stone-age-camp');
});
