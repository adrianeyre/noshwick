import { type AvatarLook, canWear, OUTFIT_PRICE, type OutfitName } from '../avatar/appearance.ts';
import { type Cosmetic, COURSE_COSMETICS, findCosmetic } from '../cosmetics/catalogue.ts';
import type { Run } from '../play/run.ts';
import { ACHIEVEMENTS, type Played } from './achievements.ts';
import { ALBUM_KINDS } from './album.ts';
import { COURSES, isCampaign, isCleared, readCourses } from './campaign.ts';
import { COINS } from './coins.ts';
import { MILESTONES } from './days.ts';
import type { EndlessBest, Save, Slot } from './save.ts';

// Every way in which progress can change. Each is a plain function from one save to the next, so that it can be made
// again on a save that another tab has changed in the meantime.

/** Something that the player has just been given, and why. */
export type Reward =
  | { readonly type: 'clear'; readonly coins: number }
  | { readonly type: 'star'; readonly star: 2 | 3; readonly coins: number }
  /** The first clear of the Daily Challenge on its date. */
  | { readonly type: 'daily'; readonly coins: number }
  | { readonly type: 'achievement'; readonly id: string; readonly coins: number }
  /** Coins are given only when the player had already bought the Cosmetic. */
  | { readonly type: 'milestone'; readonly days: number; readonly cosmetic: string; readonly coins: number }
  /** The clear that was the last of its Course, or that opened the next one. */
  | { readonly type: 'course-cleared' | 'course-opened'; readonly course: number; readonly coins: 0 }
  /** The Cosmetic of a Finale Course, which can't be bought. */
  | { readonly type: 'course'; readonly course: number; readonly cosmetic: string; readonly coins: 0 };

export interface Outcome {
  readonly save: Save;
  readonly rewards: readonly Reward[];
}

/** Gives every achievement that has now been earned, once each. */
function giveAchievements({ save, rewards }: Outcome, played: Played | null = null): Outcome {
  const earned = ACHIEVEMENTS.filter(({ id, isEarned }) => !save.achievements.includes(id) && isEarned(save, played)).map(({ id }) => id);
  if (earned.length === 0) return { save, rewards };
  return {
    save: { ...save, achievements: [...save.achievements, ...earned], coins: save.coins + earned.length * COINS.achievement },
    rewards: [...rewards, ...earned.map((id) => ({ type: 'achievement' as const, id, coins: COINS.achievement }))],
  };
}

/** Gives the Cosmetic of every Finale Course that has been cleared, once each. */
function giveCourseCosmetics({ save, rewards }: Outcome): Outcome {
  const { owned, worn } = save.cosmetics;
  const earned = COURSE_COSMETICS.filter(({ course, cosmetic }) => !owned.includes(cosmetic) && COURSES.some((each) => each.number === course && isCleared(each, save)));
  if (earned.length === 0) return { save, rewards };
  return {
    save: { ...save, cosmetics: { owned: [...owned, ...earned.map(({ cosmetic }) => cosmetic)], worn } },
    rewards: [...rewards, ...earned.map((each) => ({ type: 'course' as const, ...each, coins: 0 as const }))],
  };
}

/**
 * Gives what a save has already earned without having been given it: the Cosmetic of a Finale Course that was cleared
 * before there was one. Nothing changes otherwise.
 */
export function catchUp(save: Save): Outcome {
  const outcome = giveCourseCosmetics({ save, rewards: [] });
  return outcome.save === save ? outcome : giveAchievements(outcome);
}

/** Adds what a play has swallowed to the Album. */
function addToAlbum(save: Save, { kinds }: Pick<Run, 'kinds'>): Save {
  const found = kinds.filter((kind) => ALBUM_KINDS.has(kind) && !save.album.includes(kind));
  return found.length === 0 ? save : { ...save, album: [...save.album, ...found] };
}

/** Keeps the best result of a cleared Level, and pays for what is new. */
function addClear({ save, rewards }: Outcome, { level, stars, score }: Played): Outcome {
  if (stars === 0) return { save, rewards };
  const best = save.levels[level];
  const earned: Reward[] = best ? [] : [{ type: 'clear', coins: COINS.firstClear }];
  for (const star of [2, 3] as const) {
    if (stars >= star && (best?.stars ?? 0) < star) earned.push({ type: 'star', star, coins: COINS.star });
  }
  const result = { stars: Math.max(stars, best?.stars ?? 1) as typeof stars, score: Math.max(score, best?.score ?? 0) };
  return {
    save: {
      ...save,
      levels: { ...save.levels, [level]: result },
      coins: save.coins + earned.reduce((sum, { coins }) => sum + coins, 0),
    },
    rewards: [...rewards, ...earned],
  };
}

/** Says what a first clear has done for the Courses: finished its own, or opened the next. */
function tellCourses(before: Save, { save, rewards }: Outcome, level: string): Outcome {
  if (before.levels[level] || !save.levels[level]) return { save, rewards };
  const states = readCourses(save);
  const index = states.findIndex(({ course }) => course.levels.some(({ id }) => id === level));
  const { course, status, opens } = states[index]!;
  const isOpened = opens?.clears === 0 && readCourses(before)[index]!.opens!.clears > 0;
  return {
    save,
    rewards: [
      ...rewards,
      ...(status === 'cleared' ? [{ type: 'course-cleared' as const, course: course.number, coins: 0 as const }] : []),
      ...(isOpened ? [{ type: 'course-opened' as const, course: opens.course, coins: 0 as const }] : []),
    ],
  };
}

/** Counts a date once, however often it comes round, and gives what a milestone promises. */
function addDay({ save, rewards }: Outcome, date: string): Outcome {
  if (save.days.includes(date)) return { save, rewards };
  const days = [...save.days, date];
  const milestone = MILESTONES.find((each) => each.days === days.length);
  if (!milestone) return { save: { ...save, days }, rewards };
  const { cosmetic } = milestone;
  const isOwned = save.cosmetics.owned.includes(cosmetic);
  const coins = isOwned ? (findCosmetic(cosmetic)!.price ?? 0) : 0;
  const owned = isOwned ? save.cosmetics.owned : [...save.cosmetics.owned, cosmetic];
  return {
    save: { ...save, days, coins: save.coins + coins, cosmetics: { ...save.cosmetics, owned } },
    rewards: [...rewards, { type: 'milestone', days: days.length, cosmetic, coins }],
  };
}

/**
 * Adds a play to the player's progress, while it goes on and when it ends. `date` is the local date. Adding the same
 * play again changes nothing.
 */
export function addPlay(save: Save, played: Played, date: string): Outcome {
  if (!isCampaign(played.level)) return { save, rewards: [] };
  let outcome: Outcome = { save: addToAlbum(save, played), rewards: [] };
  if (played.result === 'cleared') outcome = giveCourseCosmetics(tellCourses(save, addClear(outcome, played), played.level));
  if (played.result !== 'playing') outcome = addDay(outcome, date);
  return giveAchievements(outcome, played);
}

/**
 * Adds a play of the Daily Challenge. `challenge` is the date that it was opened for, however late it is cleared, and
 * `date` is the one now. It isn't a clear of the Level that it comes from, so it opens nothing on the Map, and the
 * achievements for how a Level is played don't count in it.
 */
export function addDaily(save: Save, challenge: string, run: Run, date: string): Outcome {
  let outcome: Outcome = { save: addToAlbum(save, run), rewards: [] };
  const best = save.daily[challenge];
  if (run.result === 'cleared' && run.score > (best ?? -1)) {
    const isFirst = best === undefined;
    outcome = {
      save: { ...outcome.save, daily: { ...save.daily, [challenge]: run.score }, coins: save.coins + (isFirst ? COINS.dailyChallenge : 0) },
      rewards: isFirst ? [{ type: 'daily', coins: COINS.dailyChallenge }] : [],
    };
  }
  if (run.result !== 'playing') outcome = addDay(outcome, date);
  return giveAchievements(outcome);
}

/**
 * Adds a run of Endless, which changes nothing but the personal best of its World. It earns no Coins, so it adds neither
 * to the Album nor to Days Played, which could both give some.
 */
export function addEndless(save: Save, world: string, { result, score, wave }: Pick<Run, 'result' | keyof EndlessBest>): Outcome {
  if (result !== 'failed' || score <= (save.endless[world]?.score ?? 0)) return { save, rewards: [] };
  return { save: { ...save, endless: { ...save.endless, [world]: { score, wave } } }, rewards: [] };
}

/** Coins still needed to buy something, or 0. */
export function coinsShort({ coins }: Pick<Save, 'coins'>, { price }: { readonly price: number }): number {
  return Math.max(0, price - coins);
}

/** Puts a Cosmetic on, or takes off whatever is in a slot. Only one that the player owns can be put on. */
export function wear(save: Save, slot: Slot, id: string | null): Outcome {
  const { owned, worn } = save.cosmetics;
  if (worn[slot] === id || (id !== null && !(owned.includes(id) && findCosmetic(id)?.slot === slot))) return { save, rewards: [] };
  return giveAchievements({ save: { ...save, cosmetics: { owned, worn: { ...worn, [slot]: id } } }, rewards: [] });
}

/** Buys a Cosmetic and puts it on. Nothing changes if it isn't for sale, or the player owns it already or has too few Coins. */
export function buy(save: Save, cosmetic: Cosmetic): Outcome {
  const { owned, worn } = save.cosmetics;
  const { price } = cosmetic;
  if (price === null || owned.includes(cosmetic.id) || coinsShort(save, { price }) > 0) return { save, rewards: [] };
  const bought = { ...save, coins: save.coins - price, cosmetics: { owned: [...owned, cosmetic.id], worn } };
  return wear(bought, cosmetic.slot, cosmetic.id);
}

/** Saves how the Avatar looks. Nothing changes if its Outfit is one that the player doesn't have. */
export function dress(save: Save, look: AvatarLook): Outcome {
  const { bought } = save.avatar;
  if (!canWear(look.outfit, bought)) return { save, rewards: [] };
  return giveAchievements({ save: { ...save, avatar: { look, bought } }, rewards: [] });
}

/** Buys an Outfit, for good and in all of its colours. Nothing changes if the player has it already or has too few Coins. */
export function buyOutfit(save: Save, outfit: OutfitName): Outcome {
  const { look, bought } = save.avatar;
  if (canWear(outfit, bought) || coinsShort(save, { price: OUTFIT_PRICE }) > 0) return { save, rewards: [] };
  return { save: { ...save, coins: save.coins - OUTFIT_PRICE, avatar: { look, bought: [...bought, outfit] } }, rewards: [] };
}
