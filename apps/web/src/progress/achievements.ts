import type { Run } from '../play/run.ts';
import { ALBUM, countFound } from './album.ts';
import { COURSES, countStars, isCleared, isFinale } from './campaign.ts';
import type { Save } from './save.ts';

/** A Level being played, or just finished. */
export interface Played extends Run {
  readonly level: string;
}

export interface Achievement {
  readonly id: string;
  /** Whether it can be earned in Relaxed Mode, which has no timer and gives at most 1 Star. */
  readonly relaxed: boolean;
  /** Whether it has been earned, looking at progress that already includes the play, if there is one. */
  readonly isEarned: (save: Save, played: Played | null) => boolean;
}

const isWorld = (played: Played, world: string) => played.level.startsWith(`${world}/`);
const cleared = (save: Save) => Object.keys(save.levels).length;
const stars = (save: Save) => Object.values(save.levels).reduce((sum, result) => sum + result.stars, 0);

/** An achievement for something that happens in a Level. */
function during(id: string, relaxed: boolean, happened: (played: Played) => boolean): Achievement {
  return { id, relaxed, isEarned: (_, played) => played !== null && happened(played) };
}

/** An achievement for clearing a Level in a certain way. */
function clearing(id: string, relaxed: boolean, how: (played: Played) => boolean): Achievement {
  return during(id, relaxed, (played) => played.result === 'cleared' && how(played));
}

/** An achievement for progress as a whole. */
function overall(id: string, relaxed: boolean, isEarned: (save: Save) => boolean): Achievement {
  return { id, relaxed, isEarned };
}

/** An achievement for clearing every Level of one Course. */
function finishing(id: string, number: number): Achievement {
  return overall(id, true, (save) => COURSES.some((course) => course.number === number && isCleared(course, save)));
}

/**
 * Every achievement, in the order in which they are shown. What each asks for is in text.ts, so change them together.
 * None may depend on the time or date.
 */
export const ACHIEVEMENTS: readonly Achievement[] = [
  overall('first-bite', true, (save) => cleared(save) >= 1),
  overall('giant-appetite', true, (save) => Object.keys(save.levels).some(isFinale)),
  overall('second-helping', true, (save) => cleared(save) >= 10),
  overall('whole-helping', true, (save) => COURSES.some((course) => isCleared(course, save))),
  overall('full-tummy', true, (save) => cleared(save) >= 30),
  overall('star-struck', false, (save) => Object.values(save.levels).some((result) => result.stars === 3)),
  overall('constellation', true, (save) => stars(save) >= 30),
  overall('polished-off', false, (save) => COURSES.some((course) => countStars(course, save) === course.levels.length * 3)),
  finishing('just-desserts', 10),
  finishing('half-time-oranges', 50),
  finishing('grand-banquet', 100),
  during('snack-attack', true, ({ longestCombo }) => longestCombo >= 10),
  during('feeding-frenzy', true, ({ longestCombo }) => longestCombo >= 25),
  during('big-eater', true, ({ swallowed }) => swallowed >= 100),
  clearing('light-lunch', true, ({ swallowed }) => swallowed <= 15),
  clearing('cool-as-a-cucumber', true, (played) => isWorld(played, 'kitchen') && played.burns === 0),
  during('hide-and-seek', true, ({ found }) => found >= 5),
  during('power-lunch', true, ({ powerUps }) => powerUps.length > 0),
  clearing('in-good-order', true, ({ isSorting, mistakes }) => isSorting && mistakes === 0),
  clearing('try-again', false, ({ afterFailure }) => afterFailure),
  overall('curious', true, ({ album }) => countFound(album) >= 50),
  overall('world-expert', true, ({ album }) => ALBUM.some(({ kinds }) => kinds.length > 0 && countFound(album, kinds) === kinds.length)),
  overall('dressed-up', true, ({ cosmetics, avatar }) => Object.values(cosmetics.worn).some((id) => id !== null) || avatar.bought.some((name) => name === avatar.look.outfit)),
];
