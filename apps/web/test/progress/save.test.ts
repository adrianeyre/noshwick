import { describe, expect, test } from 'vitest';
import { NEW_SAVE, readSave, SaveError, upgrade } from '../../src/progress/save.ts';
import { DEFAULT_LOOK } from '../../src/avatar/appearance.ts';
import { PLAYED } from './saves.ts';

function problemOf(act: () => unknown): string {
  try {
    act();
  } catch (error) {
    if (error instanceof SaveError) return error.problem;
    throw error;
  }
  return 'none';
}

describe('reading a save', () => {
  test('gives back everything that was written', () => {
    expect(readSave(JSON.parse(JSON.stringify(PLAYED)))).toEqual(PLAYED);
    expect(readSave(NEW_SAVE)).toEqual(NEW_SAVE);
  });

  test.each<[string, unknown]>([
    ['nothing', null],
    ['text', 'progress'],
    ['a list', []],
    ['no version', { ...PLAYED, version: undefined }],
    ['an impossible version', { ...PLAYED, version: 0 }],
    ['negative Coins', { ...PLAYED, coins: -1 }],
    ['Coins that are not a number', { ...PLAYED, coins: '45' }],
    ['no Levels', { ...PLAYED, levels: undefined }],
    ['too many Stars', { ...PLAYED, levels: { 'city/1': { stars: 4, score: 1 } } }],
    ['a cleared Level without a Star', { ...PLAYED, levels: { 'city/1': { stars: 0, score: 1 } } }],
    ['a broken Album', { ...PLAYED, album: [1] }],
    ['a Cosmetic in use that is not owned', { ...PLAYED, cosmetics: { owned: [], worn: { trail: 'crumbs' } } }],
    ['no Avatar', { ...PLAYED, avatar: undefined }],
    ['a broken list of Outfits', { ...PLAYED, avatar: { look: {}, bought: 'all' } }],
    ['a date that is not one', { ...PLAYED, days: ['yesterday'] }],
    ['a broken best in Endless', { ...PLAYED, endless: { city: { score: 'high', wave: 2 } } }],
    ['a Daily Challenge without a Score', { ...PLAYED, daily: { '2026-12-24': null } }],
    ['a Daily Challenge without a date', { ...PLAYED, daily: { yesterday: 5 } }],
  ])('refuses %s as damaged', (_, value) => {
    expect(problemOf(() => readSave(value))).toBe('damaged');
  });

  test('says when it is from a newer version', () => {
    expect(problemOf(() => readSave({ ...PLAYED, version: 5, other: true }))).toBe('newer');
  });

  test('keeps what only another version of the game knows', () => {
    const save = readSave({ ...PLAYED, album: ['taxi', 'gondola'], achievements: ['later'] });
    expect(save.album).toEqual(['taxi', 'gondola']);
    expect(save.achievements).toEqual(['later']);
  });

  test("puts an option of the Avatar that it doesn't know back to the usual one, and keeps the rest", () => {
    const { look } = PLAYED.avatar;
    expect(readSave({ ...PLAYED, avatar: { look: { ...look, hair: 'mohawk' }, bought: ['viking', 'robot'] } }).avatar).toEqual({ look: { ...look, hair: 'swept' }, bought: ['viking', 'robot'] });
    // An Outfit that was never bought can't be worn.
    expect(readSave({ ...PLAYED, avatar: { look, bought: [] } }).avatar.look).toMatchObject({ outfit: 'wizard', colours: 'sky', hair: 'locs' });
  });

  test('keeps only play, and nothing about the player or the device', () => {
    expect(Object.keys(readSave({ ...PLAYED, name: 'Somebody' })).toSorted()).toEqual(['achievements', 'album', 'avatar', 'coins', 'cosmetics', 'daily', 'days', 'endless', 'levels', 'version']);
  });
});

describe('upgrading an older save', () => {
  const steps = {
    1: ({ points, ...rest }: Readonly<Record<string, unknown>>) => ({ ...rest, coins: points }),
    2: (save: Readonly<Record<string, unknown>>) => ({ ...save, days: [] }),
  };

  test('takes every step in turn and loses nothing', () => {
    expect(upgrade({ version: 1, points: 30, album: ['cow'] }, 3, steps)).toEqual({ version: 3, coins: 30, album: ['cow'], days: [] });
    expect(upgrade({ version: 2, coins: 30, album: ['cow'] }, 3, steps)).toEqual({ version: 3, coins: 30, album: ['cow'], days: [] });
  });

  test('gives a save from before the Avatar editor the usual Avatar, and keeps everything else', () => {
    const { avatar: _, endless: _endless, daily: _daily, ...rest } = PLAYED;
    expect(readSave({ ...rest, version: 1 })).toEqual({ ...PLAYED, avatar: { look: DEFAULT_LOOK, bought: [] }, endless: {}, daily: {} });
  });

  test('gives a save from before Endless and the Daily Challenge none of either, and keeps everything else', () => {
    const { endless: _, daily: _daily, ...rest } = PLAYED;
    expect(readSave({ ...rest, version: 2 })).toEqual({ ...PLAYED, endless: {}, daily: {} });
  });

  const OLD_LEVELS = Object.fromEntries([1, 2, 3, 4, 5].map((number) => [`city/${number}`, { stars: (number % 3) + 1, score: number * 100 }]));
  const NEW_LEVELS = { 'city/1': { stars: 2, score: 100 }, 'city/2': { stars: 3, score: 200 }, 'city/5': { stars: 1, score: 300 }, 'city/8': { stars: 2, score: 400 }, 'city/10': { stars: 3, score: 500 } };

  test.each([1, 2, 3])('puts each result of version %i on the new number of the same Level, and changes nothing else', (version) => {
    const { avatar, endless, daily, ...rest } = PLAYED;
    const old = { ...rest, ...(version > 1 && { avatar }), ...(version > 2 && { endless, daily }), levels: OLD_LEVELS, version };
    const save = readSave(old);
    expect(save.levels).toEqual(NEW_LEVELS);
    const { levels: _, ...others } = save;
    const { levels: _levels, ...expected } = { ...PLAYED, ...(version < 2 && { avatar: { look: DEFAULT_LOOK, bought: [] } }), ...(version < 3 && { endless: {}, daily: {} }) };
    expect(others).toEqual(expected);
    // Once it has the new numbers, they stay.
    expect(readSave(save).levels).toEqual(NEW_LEVELS);
  });

  test('refuses an old save whose Levels are broken', () => {
    expect(problemOf(() => readSave({ ...PLAYED, version: 3, levels: null }))).toBe('damaged');
  });

  test('never changes the original', () => {
    const old = Object.freeze({ version: 1, points: 30 });
    upgrade(old, 3, steps);
    expect(old).toEqual({ version: 1, points: 30 });
  });

  test('refuses a version that nothing can upgrade', () => {
    expect(problemOf(() => upgrade({ version: 1 }, 2, {}))).toBe('damaged');
  });
});
