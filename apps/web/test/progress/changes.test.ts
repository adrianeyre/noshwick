import { readdirSync, readFileSync } from 'node:fs';
import { chooseChallenge } from '@noshwick/levels/daily';
import type { LevelFile } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { fits } from '../../../../packages/simulation/src/fit.ts';
import { tierRadius } from '../../../../packages/simulation/src/growth.ts';
import { DEFAULT_LOOK, FREE_OUTFITS, OUTFIT_NAMES, OUTFIT_PRICE } from '../../src/avatar/appearance.ts';
import { COSMETICS, COURSE_COSMETICS, findCosmetic, listCosmetics } from '../../src/cosmetics/catalogue.ts';
import { ACHIEVEMENTS, type Played } from '../../src/progress/achievements.ts';
import { ALBUM, ALBUM_KINDS } from '../../src/progress/album.ts';
import { CAMPAIGN, COURSES, isFinaleCourse } from '../../src/progress/campaign.ts';
import { addDaily, addEndless, addPlay, buy, buyOutfit, catchUp, coinsShort, dress, type Reward, wear } from '../../src/progress/changes.ts';
import { COINS } from '../../src/progress/coins.ts';
import { MILESTONES, toLocalDate } from '../../src/progress/days.ts';
import { NEW_SAVE, readSave, type Save } from '../../src/progress/save.ts';
import { text } from '../../src/text.ts';
import { clears, PLAYED, play } from './saves.ts';

const DAY = '2026-12-24';
/** The ids of the Levels of a Course. */
const course = (number: number) => COURSES.find((each) => each.number === number)!.levels.map(({ id }) => id);
const typesOf = (rewards: readonly Reward[]) => rewards.map((reward) => (reward.type === 'star' ? `star ${reward.star}` : reward.type));
/** Leaves achievements out, which have tests of their own. */
const paid = (rewards: readonly Reward[]) => rewards.filter(({ type }) => type !== 'achievement').reduce((sum, { coins }) => sum + coins, 0);

describe('Coins', () => {
  test.each([
    [1, 20],
    [2, 30],
    [3, 40],
  ] as const)('a first clear with %i Stars earns %i', (stars, coins) => {
    const { save, rewards } = addPlay(NEW_SAVE, play({ stars }), DAY);
    expect(paid(rewards)).toBe(coins);
    expect(save.coins).toBe(rewards.reduce((sum, reward) => sum + reward.coins, 0));
    expect(save.levels['city/1']).toEqual({ stars, score: 500 });
  });

  test('only a new Star earns anything when a Level is cleared again', () => {
    let { save } = addPlay(NEW_SAVE, play({ stars: 1 }), DAY);
    const again = addPlay(save, play({ stars: 1, score: 900 }), DAY);
    expect(again.rewards).toEqual([]);
    expect(again.save.coins).toBe(save.coins);

    const better = addPlay(save, play({ stars: 2 }), DAY);
    expect(typesOf(better.rewards)).toEqual(['star 2']);
    save = better.save;
    const best = addPlay(save, play({ stars: 3 }), DAY);
    expect(typesOf(best.rewards).slice(0, 1)).toEqual(['star 3']);
    expect(paid(best.rewards)).toBe(10);
    // A worse result takes nothing away.
    const worse = addPlay(best.save, play({ stars: 1, score: 10 }), DAY);
    expect(worse.save.levels['city/1']).toEqual({ stars: 3, score: 500 });
    expect(worse.rewards).toEqual([]);
  });

  test('a failed Level earns none and is not cleared', () => {
    const { save, rewards } = addPlay(NEW_SAVE, play({ result: 'failed', stars: 0 }), DAY);
    expect(rewards).toEqual([]);
    expect(save.levels).toEqual({});
  });

  test('an example gives nothing at all', () => {
    expect(addPlay(NEW_SAVE, play({ level: 'examples/first-steps', kinds: ['taxi'] }), DAY)).toEqual({ save: NEW_SAVE, rewards: [] });
  });

  test('the best Score is kept', () => {
    const { save } = addPlay(PLAYED, play({ score: 5000 }), DAY);
    expect(save.levels['city/1']).toEqual({ stars: 2, score: 5000 });
  });
});

describe('the Album', () => {
  test('gets a kind the first time that it is swallowed, also while playing and after a failure', () => {
    const during = addPlay(NEW_SAVE, play({ result: 'playing', stars: 0, kinds: ['bench'] }), DAY).save;
    expect(during.album).toEqual(['bench']);
    expect(during.days).toEqual([]);
    const failed = addPlay(during, play({ result: 'failed', stars: 0, kinds: ['bench', 'taxi'] }), DAY).save;
    expect(failed.album).toEqual(['bench', 'taxi']);
    expect(addPlay(failed, play({ result: 'playing', stars: 0, kinds: ['taxi'] }), DAY).save).toBe(failed);
  });

  test('does not depend on Stars, so that Relaxed Mode counts', () => {
    expect(addPlay(NEW_SAVE, play({ stars: 1, kinds: ['cow'] }), DAY).save.album).toEqual(['cow']);
  });

  test('has a page for every World that has Levels, with everything in them and nobody from a crowd', () => {
    expect(ALBUM.map(({ id }) => id)).toEqual(CAMPAIGN.map(({ id }) => id));
    for (const { kinds } of ALBUM) expect(kinds.length).toBeGreaterThan(20);
    expect([...ALBUM_KINDS].filter((kind) => kind.startsWith('pupil'))).toEqual([]);
    expect(ALBUM.find(({ id }) => id === 'garden')!.kinds).toContain('shed');
  });
});

test.each(ALBUM.map(({ id, kinds }) => [id, kinds] as const))('everything on the page of %s fits into the hole in one of its Levels', (world, kinds) => {
  const folder = new URL(`../../../../packages/levels/worlds/${world}/`, import.meta.url);
  const levels = readdirSync(folder).map((file) => JSON.parse(readFileSync(new URL(file, folder), 'utf8')) as LevelFile);
  const reachable = levels.flatMap(({ objects, tierMass }) =>
    Object.entries(objects).filter(([kind, { shape, size }]) => fits({ kind, shape, size, x: 0, z: 0 }, tierRadius(tierMass.length + 1))).map(([kind]) => kind),
  );
  expect(kinds.filter((kind) => !reachable.includes(kind))).toEqual([]);
});

describe('achievements', () => {
  const built = CAMPAIGN.flatMap(({ levels }) => levels.map(({ id }) => id));
  const kinds = [...ALBUM_KINDS];
  const worn: Save = { ...NEW_SAVE, cosmetics: { owned: ['halo'], worn: { skin: null, trail: null, rim: 'halo' } } };
  /** For each: what just fails to earn it, and what just does. */
  const CASES: Readonly<Record<string, readonly [missed: readonly [Save, Played], earned: readonly [Save, Played]]>> = {
    'first-bite': [[NEW_SAVE, play({ result: 'failed', stars: 0 })], [NEW_SAVE, play()]],
    'giant-appetite': [[NEW_SAVE, play({ level: 'city/8' })], [NEW_SAVE, play({ level: 'city/10' })]],
    'second-helping': [[clears(built.slice(0, 8)), play({ level: built[8]! })], [clears(built.slice(0, 9)), play({ level: built[9]! })]],
    'whole-helping': [[clears(course(5).slice(2)), play({ level: 'city/5' })], [clears(course(5).slice(1)), play({ level: 'city/5' })]],
    'full-tummy': [[clears(built.slice(0, 28)), play({ level: built[28]! })], [clears(built.slice(0, 29)), play({ level: built[29]! })]],
    'star-struck': [[NEW_SAVE, play({ stars: 2 })], [NEW_SAVE, play({ stars: 3 })]],
    constellation: [[clears(built.slice(1, 15), 2), play()], [clears(built.slice(1, 15), 2), play({ stars: 2 })]],
    'polished-off': [[clears(course(1).slice(1), 3), play({ stars: 2 })], [clears(course(1).slice(1), 3), play({ stars: 3 })]],
    'just-desserts': [[clears(course(10).slice(2)), play({ level: 'city/10' })], [clears(course(10).slice(1)), play({ level: 'city/10' })]],
    'half-time-oranges': [[clears(course(50).slice(2)), play({ level: 'city/50' })], [clears(course(50).slice(1)), play({ level: 'city/50' })]],
    'grand-banquet': [[clears(course(100).slice(2)), play({ level: 'city/100' })], [clears(course(100).slice(1)), play({ level: 'city/100' })]],
    'snack-attack': [[NEW_SAVE, play({ longestCombo: 9 })], [NEW_SAVE, play({ longestCombo: 10, result: 'playing' })]],
    'feeding-frenzy': [[NEW_SAVE, play({ longestCombo: 24 })], [NEW_SAVE, play({ longestCombo: 25 })]],
    'big-eater': [[NEW_SAVE, play({ swallowed: 99 })], [NEW_SAVE, play({ swallowed: 100, result: 'failed', stars: 0 })]],
    'light-lunch': [[NEW_SAVE, play({ swallowed: 16 })], [NEW_SAVE, play({ swallowed: 15 })]],
    'cool-as-a-cucumber': [[NEW_SAVE, play({ level: 'kitchen/1', burns: 1 })], [NEW_SAVE, play({ level: 'kitchen/1' })]],
    'hide-and-seek': [[NEW_SAVE, play({ found: 4 })], [NEW_SAVE, play({ found: 5 })]],
    'power-lunch': [[NEW_SAVE, play()], [NEW_SAVE, play({ powerUps: ['magnet'] })]],
    'in-good-order': [[NEW_SAVE, play({ isSorting: true, mistakes: 1 })], [NEW_SAVE, play({ isSorting: true })]],
    'try-again': [[NEW_SAVE, play()], [NEW_SAVE, play({ afterFailure: true })]],
    curious: [[NEW_SAVE, play({ kinds: kinds.slice(0, 49) })], [NEW_SAVE, play({ kinds: kinds.slice(0, 50) })]],
    'world-expert': [[NEW_SAVE, play({ kinds: ALBUM[0]!.kinds.slice(1) })], [NEW_SAVE, play({ kinds: ALBUM[0]!.kinds })]],
    'dressed-up': [[NEW_SAVE, play()], [worn, play()]],
  };

  test('there are 23, worth 575 Coins, and each says what it asks for', () => {
    expect(ACHIEVEMENTS).toHaveLength(23);
    expect(ACHIEVEMENTS.length * COINS.achievement).toBe(575);
    expect(ACHIEVEMENTS.map(({ id }) => id).toSorted()).toEqual(Object.keys(text.achievements.list).toSorted());
    expect(Object.keys(CASES).toSorted()).toEqual(ACHIEVEMENTS.map(({ id }) => id).toSorted());
  });

  test.each(Object.entries(CASES))('%s is earned once, and not a moment before', (id, [missed, earned]) => {
    expect(addPlay(...missed, DAY).save.achievements).not.toContain(id);
    const { save, rewards } = addPlay(...earned, DAY);
    expect(save.achievements).toContain(id);
    expect(rewards).toContainEqual({ type: 'achievement', id, coins: 25 });
    const again = addPlay(save, earned[1], '2027-01-01');
    expect(again.save.achievements.filter((each) => each === id)).toHaveLength(1);
    expect(again.rewards).toEqual([]);
  });

  test.each(ACHIEVEMENTS.filter(({ relaxed }) => relaxed).map(({ id }) => id))('%s can be earned with 1 Star and no failure', (id) => {
    const [start, played] = CASES[id]![1];
    // Thirty Levels with 1 Star each are enough for the one that counts Stars.
    const save = id === 'constellation' ? clears(built.slice(1, 30)) : start;
    expect(addPlay(save, { ...played, stars: played.result === 'cleared' ? 1 : 0, afterFailure: false }, DAY).save.achievements).toContain(id);
  });

  test('all the Levels or Stars of a World no longer earn anything by themselves', () => {
    const world = clears(CAMPAIGN[0]!.levels.slice(1).map(({ id }) => id), 3);
    const { achievements } = addPlay(world, play({ stars: 3 }), DAY).save;
    expect(achievements).not.toContain('whole-helping');
    expect(achievements).not.toContain('polished-off');
  });

  test('what an older save has is kept, and never paid again', () => {
    const old = readSave({ ...clears(['city/1', 'city/2', 'city/3', 'city/4', 'city/5'], 3), version: 3, achievements: ['first-bite', 'whole-helping', 'polished-off'], coins: 90 });
    expect(old.achievements).toEqual(['first-bite', 'whole-helping', 'polished-off']);
    const almost = { ...old, levels: { ...old.levels, ...clears(course(1).slice(1), 3).levels } };
    const { save, rewards } = addPlay(almost, play({ stars: 3 }), DAY);
    expect(save.achievements).toEqual(expect.arrayContaining(['whole-helping', 'polished-off']));
    expect(new Set(save.achievements).size).toBe(save.achievements.length);
    expect(rewards.filter((reward) => reward.type === 'achievement' && ['first-bite', 'whole-helping', 'polished-off'].includes(reward.id))).toEqual([]);
  });

  test('none depends on the date', () => {
    for (const [start, played] of Object.values(CASES).map(([, earned]) => earned)) {
      expect(addPlay(start, played, '2026-01-01').save.achievements).toEqual(addPlay(start, played, '2031-07-15').save.achievements);
    }
  });
});

const finish = (save: Save, date: string) => addPlay(save, play({ result: 'failed', stars: 0 }), date);
const after = (count: number, start: Save = NEW_SAVE) => Array.from({ length: count }, (_, day) => `2026-03-${String(day + 1).padStart(2, '0')}`).reduce((save, date) => finish(save, date).save, start);

describe('Days Played', () => {
  test('rises once for each date on which a Level is finished', () => {
    const one = finish(NEW_SAVE, '2026-12-24').save;
    expect(one.days).toHaveLength(1);
    expect(finish(one, '2026-12-24').save).toBe(one);
    expect(finish(one, '2026-12-25').save.days).toHaveLength(2);
  });

  test('does not mind missed days, or a clock that goes back', () => {
    const later = finish(finish(NEW_SAVE, '2026-12-24').save, '2028-06-01').save;
    expect(later.days).toHaveLength(2);
    const back = finish(later, '2026-12-24').save;
    expect(back.days).toHaveLength(2);
    // After a clock that was wrong is put right, new days still count.
    expect(finish(back, '2026-12-25').save.days).toHaveLength(3);
  });

  test.each([
    ['Pacific/Kiritimati', '2026-12-25'],
    ['Europe/London', '2026-12-24'],
    ['Pacific/Pago_Pago', '2026-12-23'],
  ])('uses the date in %s', (zone, date) => {
    const before = process.env['TZ'];
    process.env['TZ'] = zone;
    try {
      expect(toLocalDate(new Date('2026-12-24T10:30:00Z'))).toBe(date);
    } finally {
      if (before === undefined) delete process.env['TZ'];
      else process.env['TZ'] = before;
    }
  });

  test('a milestone gives its Cosmetic, or its price if the player owns it', () => {
    const [{ days, cosmetic }] = MILESTONES as [(typeof MILESTONES)[number]];
    const { save, rewards } = finish(after(days - 1), '2026-04-01');
    expect(save.cosmetics.owned).toEqual([cosmetic]);
    expect(rewards).toEqual([{ type: 'milestone', days, cosmetic, coins: 0 }]);

    const { price } = findCosmetic(cosmetic)!;
    const owner: Save = { ...NEW_SAVE, cosmetics: { ...NEW_SAVE.cosmetics, owned: [cosmetic] } };
    const again = finish(after(days - 1, owner), '2026-04-01');
    expect(again.save.cosmetics.owned).toEqual([cosmetic]);
    expect(again.save.coins).toBe(price!);
  });

  test('every milestone gives a different Cosmetic that exists', () => {
    expect(new Set(MILESTONES.map(({ cosmetic }) => cosmetic)).size).toBe(MILESTONES.length);
    for (const { cosmetic } of MILESTONES) expect(findCosmetic(cosmetic)?.price).toBeGreaterThan(0);
  });
});

describe('buying Cosmetics', () => {
  const halo = findCosmetic('halo')!;
  const cost = { price: 50 };
  const sold = COSMETICS.filter(({ price }) => price !== null);

  test('there are 4 for sale in each slot, from 50 to 150 Coins, with names', () => {
    for (const slot of ['skin', 'trail', 'rim']) expect(sold.filter((each) => each.slot === slot)).toHaveLength(4);
    for (const { price } of sold) expect(price! >= 50 && price! <= 150).toBe(true);
    expect(Object.keys(text.shop.cosmetics).toSorted()).toEqual(COSMETICS.map(({ id }) => id).toSorted());
  });

  test('takes the price and puts it on', () => {
    const { save, rewards } = buy({ ...NEW_SAVE, coins: 60 }, halo);
    expect(save.cosmetics).toEqual({ owned: ['halo'], worn: { skin: null, trail: null, rim: 'halo' } });
    expect(rewards).toEqual([{ type: 'achievement', id: 'dressed-up', coins: 25 }]);
    expect(save.coins).toBe(60 - 50 + 25);
    expect(readSave(save)).toEqual(save);
  });

  test('needs enough Coins, and says how many are missing', () => {
    const poor = { ...NEW_SAVE, coins: 49 };
    expect(coinsShort(poor, cost)).toBe(1);
    expect(buy(poor, halo).save).toBe(poor);
    expect(coinsShort({ coins: 50 }, cost)).toBe(0);
  });

  test('never charges twice', () => {
    const { save } = buy({ ...NEW_SAVE, coins: 200 }, halo);
    expect(buy(save, halo).save).toBe(save);
  });

  test('only what is owned can be put on, in its own slot, and it can be taken off', () => {
    expect(wear(NEW_SAVE, 'rim', 'halo').save).toBe(NEW_SAVE);
    const { save } = buy({ ...NEW_SAVE, coins: 200 }, halo);
    expect(wear(save, 'skin', 'halo').save).toBe(save);
    const bare = wear(save, 'rim', null).save;
    expect(bare.cosmetics).toEqual({ owned: ['halo'], worn: { skin: null, trail: null, rim: null } });
    expect(wear(bare, 'rim', 'halo').save.cosmetics.worn.rim).toBe('halo');
  });
});

const told = (rewards: readonly Reward[]) => rewards.filter(({ type }) => type === 'course-opened' || type === 'course-cleared');

describe('Courses', () => {
  test('the clear that opens the next one says so, once', () => {
    const [seventh, eighth] = course(1).slice(6);
    expect(told(addPlay(clears(course(1).slice(0, 5)), play({ level: course(1)[5]! }), DAY).rewards)).toEqual([]);
    const { save, rewards } = addPlay(clears(course(1).slice(0, 6)), play({ level: seventh! }), DAY);
    expect(told(rewards)).toEqual([{ type: 'course-opened', course: 2, coins: 0 }]);
    expect(told(addPlay(save, play({ level: seventh!, stars: 3 }), DAY).rewards)).toEqual([]);
    expect(told(addPlay(save, play({ level: eighth! }), DAY).rewards)).toEqual([]);
  });

  test('the last clear of one says that it is cleared, once', () => {
    const { save, rewards } = addPlay(clears(course(2).slice(1)), play({ level: course(2)[0]! }), DAY);
    expect(told(rewards)).toEqual([{ type: 'course-cleared', course: 2, coins: 0 }]);
    expect(told(addPlay(save, play({ level: course(2)[0]!, stars: 3 }), DAY).rewards)).toEqual([]);
  });
});

describe.each(COURSE_COSMETICS)('the Cosmetic of Finale Course $course', ({ course: number, cosmetic }) => {
  const ids = course(number);
  const last = play({ level: ids[0]! });
  const given = { type: 'course', course: number, cosmetic, coins: 0 };

  test('is given once, for the clear that completes the Course, with 1 Star too', () => {
    expect(addPlay(clears(ids.slice(2)), last, DAY).save.cosmetics.owned).toEqual([]);
    const { save, rewards } = addPlay(clears(ids.slice(1)), last, DAY);
    expect(save.cosmetics).toEqual({ owned: [cosmetic], worn: NEW_SAVE.cosmetics.worn });
    expect(rewards.filter(({ type }) => type === 'course')).toEqual([given]);
    expect(readSave(save)).toEqual(save);
    const again = addPlay(save, play({ level: ids[1]!, stars: 3 }), DAY);
    expect(again.save.cosmetics.owned).toEqual([cosmetic]);
    expect(typesOf(again.rewards)).not.toContain('course');
  });

  test('is given to a save that had cleared the Course before there was one, with its achievement', () => {
    const old = clears(ids);
    const { save, rewards } = catchUp(old);
    expect(save.cosmetics.owned).toEqual([cosmetic]);
    expect(rewards[0]).toEqual(given);
    const achievement = ({ 10: 'just-desserts', 50: 'half-time-oranges', 100: 'grand-banquet' } as Record<number, string>)[number];
    if (achievement) expect(save.achievements).toContain(achievement);
    expect(catchUp(save)).toEqual({ save, rewards: [] });
    const short = clears(ids.slice(1));
    expect(catchUp(short).save).toBe(short);
  });

  test('is never sold, and can be worn once it is owned', () => {
    const rich = { ...NEW_SAVE, coins: 9999 };
    expect(buy(rich, findCosmetic(cosmetic)!).save).toBe(rich);
    const { slot } = findCosmetic(cosmetic)!;
    expect(wear(rich, slot, cosmetic).save).toBe(rich);
    expect(wear(catchUp(clears(ids)).save, slot, cosmetic).save.cosmetics.worn[slot]).toBe(cosmetic);
  });

});

describe('the Cosmetics of Finale Courses', () => {
  test('there is one for each of the ten, with skins, trails and rim effects among them', () => {
    expect(COURSE_COSMETICS.map((each) => each.course)).toEqual([10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
    expect(new Set(COURSE_COSMETICS.map(({ cosmetic }) => findCosmetic(cosmetic)!.slot))).toEqual(new Set(['skin', 'trail', 'rim']));
  });

  test('one is shown only once its Course exists', () => {
    const shown = listCosmetics([10, 11, 20].map((number) => ({ number }))).map(({ id }) => id);
    expect(shown).toContain('jewels');
    expect(shown).not.toContain('honeycomb');
    expect(shown).toContain('halo');
    expect(listCosmetics(COURSES)).toEqual(COSMETICS);
  });

  test('belongs to a Finale Course, and every Cosmetic without a price has one', () => {
    for (const each of COURSE_COSMETICS) expect(isFinaleCourse(each.course)).toBe(true);
    expect(COURSE_COSMETICS.map((each) => each.cosmetic).toSorted()).toEqual(COSMETICS.filter(({ price }) => price === null).map(({ id }) => id).toSorted());
  });
});

describe('the Avatar', () => {
  const viking = { ...DEFAULT_LOOK, outfit: 'viking', colours: 'moss' } as const;

  test('three Outfits are free, and each of the others costs 300 Coins', () => {
    expect(FREE_OUTFITS).toHaveLength(3);
    expect(OUTFIT_PRICE).toBe(300);
    for (const outfit of OUTFIT_NAMES) {
      const isSaved = dress(NEW_SAVE, { ...DEFAULT_LOOK, outfit }).save.avatar.look.outfit === outfit;
      expect(isSaved, outfit).toBe(FREE_OUTFITS.includes(outfit));
      const { coins, avatar } = buyOutfit({ ...NEW_SAVE, coins: 310 }, outfit).save;
      expect({ coins, bought: avatar.bought }, outfit).toEqual(isSaved ? { coins: 310, bought: [] } : { coins: 10, bought: [outfit] });
    }
  });

  test('every Appearance is free', () => {
    const look = { ...DEFAULT_LOOK, hair: 'afro', beard: 'full', glasses: 'round', hearing: 'implant', shape: 'round', headwear: false } as const;
    expect(dress(NEW_SAVE, look).save).toEqual({ ...NEW_SAVE, avatar: { look, bought: [] } });
  });

  test('an Outfit can be saved only once it is bought, and is paid for once', () => {
    const rich = { ...NEW_SAVE, coins: 700 };
    expect(dress(rich, viking).save).toBe(rich);
    const { save } = buyOutfit(rich, 'viking');
    expect(buyOutfit(save, 'viking').save).toBe(save);
    const dressed = dress(save, viking);
    expect(dressed.save.avatar).toEqual({ look: viking, bought: ['viking'] });
    expect(dressed.save.achievements).toEqual(['dressed-up']);
    expect(readSave(dressed.save)).toEqual(dressed.save);
  });

  test('nothing changes with too few Coins', () => {
    const poor = { ...NEW_SAVE, coins: 299 };
    expect(coinsShort(poor, { price: OUTFIT_PRICE })).toBe(1);
    expect(buyOutfit(poor, 'viking').save).toBe(poor);
  });
});

const daily = (score: number, changes: Partial<Played> = {}) => play({ score, ...changes });

/** A run of Endless, which always ends when time is up. */
const endless = (score: number, wave: number, changes: Partial<Played> = {}) => play({ result: 'failed', stars: 0, score, wave, ...changes });

describe('the Daily Challenge', () => {
  test('earns 20 Coins for the first clear of a date only, and keeps the best Score of it', () => {
    const first = addDaily(NEW_SAVE, DAY, daily(500), DAY);
    expect(first.rewards).toEqual([{ type: 'daily', coins: 20 }]);
    const worse = addDaily(first.save, DAY, daily(300), DAY);
    expect(worse).toEqual({ save: first.save, rewards: [] });
    const better = addDaily(worse.save, DAY, daily(800), DAY);
    expect(better.rewards).toEqual([]);
    expect(better.save).toMatchObject({ coins: 20, daily: { [DAY]: 800 } });
    // The same play twice, as when it is stored.
    expect(addDaily(better.save, DAY, daily(800), DAY).save).toEqual(better.save);
  });

  test('a play that runs out of time earns nothing, and still counts as a day', () => {
    const { save, rewards } = addDaily(NEW_SAVE, DAY, daily(500, { result: 'failed', stars: 0, kinds: ['taxi'] }), DAY);
    expect(rewards).toEqual([]);
    expect(save).toMatchObject({ coins: 0, daily: {}, days: [DAY], album: ['taxi'] });
  });

  test('clears no Level of the Map', () => {
    expect(addDaily(NEW_SAVE, DAY, daily(500, { stars: 3 }), DAY).save.levels).toEqual({});
  });

  test('missing days costs nothing', () => {
    const { save } = addDaily(NEW_SAVE, DAY, daily(500), DAY);
    const later = addDaily(save, '2027-03-02', daily(100), '2027-03-02');
    expect(later.rewards).toEqual([{ type: 'daily', coins: 20 }]);
    expect(later.save).toMatchObject({ coins: 40, daily: { [DAY]: 500, '2027-03-02': 100 }, days: [DAY, '2027-03-02'] });
  });

  test('a clock or time zone that changes never loses progress or earns a date twice', () => {
    const zone = process.env['TZ'];
    let save: Save = { ...PLAYED, daily: {}, days: [] };
    const visits = [
      ['Europe/London', '2026-12-24T12:00:00Z'],
      // Across the date line and back, then years ahead, back again, and before computers had clocks.
      ['Pacific/Kiritimati', '2026-12-24T12:00:00Z'],
      ['Pacific/Pago_Pago', '2026-12-25T05:00:00Z'],
      ['Europe/London', '2031-01-01T12:00:00Z'],
      ['Europe/London', '2026-12-24T13:00:00Z'],
      ['Europe/London', '1969-07-20T20:17:00Z'],
    ] as const;
    try {
      const earned = visits.map(([place, moment], index) => {
        process.env['TZ'] = place;
        const date = toLocalDate(new Date(moment));
        expect(chooseChallenge(date)).toBeDefined();
        const { save: next, rewards } = addDaily(save, date, daily(100 + index), date);
        save = readSave(structuredClone(next));
        return rewards.filter(({ type }) => type === 'daily').length;
      });
      // The 24th, the 25th, the 24th again, 2031, the 24th again and 1969.
      expect(earned).toEqual([1, 1, 0, 1, 0, 1]);
    } finally {
      if (zone === undefined) delete process.env['TZ'];
      else process.env['TZ'] = zone;
    }
    expect(save).toMatchObject({ levels: PLAYED.levels, endless: PLAYED.endless, daily: { '2026-12-24': 104, '2026-12-25': 101, '2031-01-01': 103, '1969-07-20': 105 } });
  });
});

describe('Endless', () => {
  test('keeps the best Score of each World with its Wave', () => {
    const first = addEndless(NEW_SAVE, 'city', endless(500, 3)).save;
    expect(first.endless).toEqual({ city: { score: 500, wave: 3 } });
    expect(addEndless(first, 'city', endless(400, 4)).save).toBe(first);
    expect(addEndless(first, 'farmyard', endless(10, 1)).save.endless).toEqual({ city: { score: 500, wave: 3 }, farmyard: { score: 10, wave: 1 } });
  });

  test('earns no Coins, now or later, whatever is swallowed', () => {
    const { save, rewards } = addEndless(NEW_SAVE, 'city', endless(9000, 20, { kinds: [...ALBUM_KINDS], swallowed: 900, longestCombo: 90, found: 9 }));
    expect(rewards).toEqual([]);
    expect(save).toEqual({ ...NEW_SAVE, endless: { city: { score: 9000, wave: 20 } } });
  });

  test('a run that is not over, or without a swallow, is no personal best', () => {
    expect(addEndless(NEW_SAVE, 'city', endless(500, 3, { result: 'playing' })).save).toBe(NEW_SAVE);
    expect(addEndless(NEW_SAVE, 'city', endless(0, 1)).save).toBe(NEW_SAVE);
  });
});

describe("the player's calendar date", () => {
  test.each([
    ['Europe/London', '2026-12-24T23:59:59Z', '2026-12-24'],
    ['Europe/London', '2026-12-25T00:00:00Z', '2026-12-25'],
    // In summer, midnight in London is an hour earlier than in UTC.
    ['Europe/London', '2026-07-01T23:30:00Z', '2026-07-02'],
    ['Pacific/Kiritimati', '2026-12-24T10:00:00Z', '2026-12-25'],
    ['Pacific/Pago_Pago', '2026-12-25T10:59:00Z', '2026-12-24'],
    ['Asia/Kolkata', '2026-02-28T18:30:00Z', '2026-03-01'],
  ])('in %s at %s is %s', (zone, moment, date) => {
    const usual = process.env['TZ'];
    process.env['TZ'] = zone;
    try {
      expect(toLocalDate(new Date(moment))).toBe(date);
    } finally {
      if (usual === undefined) delete process.env['TZ'];
      else process.env['TZ'] = usual;
    }
  });
});
