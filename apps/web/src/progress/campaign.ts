import { type RegionId, regionOf, WORLDS } from '@noshwick/levels/map';
import { LEVELS, type LevelEntry } from '../levels.ts';
import type { Save } from './save.ts';

/** Clears in a Course that open the next one. */
const CLEARS_TO_OPEN = 7;
/** Every Course with a number that this divides is a Finale Course. */
export const COURSES_IN_BLOCK = 10;

export interface CampaignWorld {
  /** Its folder, such as "building-site". */
  readonly id: string;
  readonly region: RegionId;
  /** In order. */
  readonly levels: readonly LevelEntry[];
}

/** Every World of the Map that has been built, in order. The rest aren't shown until they are. */
export function listWorlds(levels: readonly LevelEntry[] = LEVELS): readonly CampaignWorld[] {
  return WORLDS.map((name) => {
    const id = name.replaceAll(' ', '-');
    return { id, region: regionOf(name), levels: levels.filter(({ group }) => group === id) };
  }).filter((world) => world.levels.length > 0);
}

export const CAMPAIGN = listWorlds();

/** The Levels with the same number in every World. */
export interface Course {
  readonly number: number;
  /** In the order of the Worlds. A World that has no Level with this number is left out. */
  readonly levels: readonly LevelEntry[];
}

/** The number of a Level's Course, which is its own number in its World. */
export const courseOf = ({ name }: Pick<LevelEntry, 'name'>): number => Number(name);

/** Every Course that has a Level, in order, which is the order of play. */
export function listCourses(worlds: readonly CampaignWorld[] = CAMPAIGN): readonly Course[] {
  const courses = Map.groupBy(worlds.flatMap(({ levels }) => levels), courseOf);
  return [...courses].map(([number, levels]) => ({ number, levels })).toSorted((a, b) => a.number - b.number);
}

export const COURSES = listCourses();

export const isFinaleCourse = (number: number): boolean => number % COURSES_IN_BLOCK === 0;

/** How many clears of a Course open the next one: any 7, or 70% of a Course with fewer than ten Levels. */
export function clearsToOpen({ levels }: Course): number {
  return Math.min(CLEARS_TO_OPEN, Math.ceil((levels.length * 7) / 10));
}

/** Every Level on the Map, in the order of play. */
export const ORDER: readonly LevelEntry[] = COURSES.flatMap(({ levels }) => levels);
const BY_ID: ReadonlyMap<string, LevelEntry> = new Map(ORDER.map((level) => [level.id, level]));

/** Whether a Level is on the Map. The examples aren't, so they give no progress. */
export function isCampaign(id: string): boolean {
  return BY_ID.has(id);
}

/** Whether a Level is a Finale, which ends in the fall of its World's Landmark. */
export function isFinale(id: string): boolean {
  const level = BY_ID.get(id);
  return level !== undefined && isFinaleCourse(courseOf(level));
}

type Results = Pick<Save, 'levels'>;
interface Levels {
  readonly levels: readonly LevelEntry[];
}

export function countClears({ levels }: Levels, save: Results): number {
  return levels.filter(({ id }) => save.levels[id]).length;
}

export function countStars({ levels }: Levels, save: Results): number {
  return levels.reduce((sum, { id }) => sum + (save.levels[id]?.stars ?? 0), 0);
}

export const isCleared = (course: Levels, save: Results): boolean => course.levels.length > 0 && countClears(course, save) === course.levels.length;

export type LevelState = 'cleared' | 'open' | 'locked';

/** A Course, and how many more clears in the one before it open it. */
export interface Opening {
  readonly course: number;
  readonly clears: number;
}

export interface CourseState {
  readonly course: Course;
  /** It is cleared once all of its Levels are. */
  readonly status: LevelState;
  readonly clears: number;
  readonly stars: number;
  /** For a locked Course, the one whose clears open it, and how many more it takes. */
  readonly needs: Opening | null;
  /** The Course after this one, and how many more clears here open it, which is none once it is open. Null for the last. */
  readonly opens: Opening | null;
  readonly levels: readonly { readonly level: LevelEntry; readonly state: LevelState }[];
}

/**
 * What is open on the Map. Only clears matter, and never Stars. A Level that has been cleared stays open, even in a
 * Course that is locked. `everything` opens all of them.
 */
export function readCourses(save: Results, { courses = COURSES, everything = false }: { readonly courses?: readonly Course[]; readonly everything?: boolean } = {}): readonly CourseState[] {
  const counted = courses.map((course) => {
    const clears = countClears(course, save);
    return { course, clears, missing: everything ? 0 : Math.max(0, clearsToOpen(course) - clears) };
  });
  return counted.map(({ course, clears, missing }, index): CourseState => {
    const before = counted[index - 1];
    const after = counted[index + 1];
    const isOpen = !before || before.missing === 0;
    return {
      course,
      status: clears === course.levels.length ? 'cleared' : isOpen ? 'open' : 'locked',
      clears,
      stars: countStars(course, save),
      needs: isOpen ? null : { course: before.course.number, clears: before.missing },
      opens: after ? { course: after.course.number, clears: missing } : null,
      levels: course.levels.map((level) => ({ level, state: save.levels[level.id] ? 'cleared' : isOpen ? 'open' : 'locked' })),
    };
  });
}

/** Whether the player may play a Level. An example always can be. */
export function isUnlocked(id: string, save: Results): boolean {
  const found = readCourses(save).flatMap(({ levels }) => levels).find(({ level }) => level.id === id);
  return found?.state !== 'locked';
}

/** Whether a World can be played in Endless, which takes a clear of its first Level. */
export function isEndlessOpen(world: string, save: Results): boolean {
  return save.levels[`${world}/1`] !== undefined;
}

const listOpen = (levels: CourseState['levels']) => levels.filter(({ state }) => state === 'open').map(({ level }) => level);

/**
 * The Level to play next, which is the first in its Course that can be played and isn't cleared. It is in the Course of
 * the last Level played, or else in the next Course that has one, or in one before it. Without a last Level, it is as
 * far on as the player has got. `canPlay` leaves out those that can't be opened now.
 */
export function findNext(states: readonly CourseState[], last: string | null, canPlay: (id: string) => boolean = () => true): LevelEntry | undefined {
  const place = states.findIndex(({ course }) => course.levels.some(({ id }) => id === last));
  const order = place < 0 ? states.toReversed() : [...states.slice(place), ...states.slice(0, place)];
  return order.flatMap(({ levels }) => listOpen(levels)).find(({ id }) => canPlay(id));
}

/**
 * The Level that the Map suggests: the one to play next. Without a connection it is the first of those that can be played,
 * or else the furthest cleared one that can. If none can, or everything is cleared, nothing changes.
 */
export function suggestLevel(states: readonly CourseState[], last: string | null, canPlay: (id: string) => boolean): LevelEntry | undefined {
  const next = findNext(states, last);
  if (!next) return undefined;
  const cleared = states.flatMap(({ levels }) => levels).filter(({ state }) => state === 'cleared');
  return findNext(states, last, canPlay) ?? cleared.findLast(({ level }) => canPlay(level.id))?.level ?? next;
}

/**
 * Where to go after a Level: on through its Course and round to what was left out, and then to the next open Courses.
 * It is nothing once those are all cleared, whatever is left in an earlier Course.
 */
export function listOnward(states: readonly CourseState[], id: string): readonly LevelEntry[] {
  const place = states.findIndex(({ course }) => course.levels.some((level) => level.id === id));
  if (place < 0) return [];
  const { levels } = states[place]!;
  const here = levels.findIndex(({ level }) => level.id === id);
  return listOpen([...levels.slice(here + 1), ...levels.slice(0, here), ...states.slice(place + 1).flatMap((state) => state.levels)]);
}

/** The first Level to go on to after clearing one, if there is any. */
export function findOnward(states: readonly CourseState[], id: string): LevelEntry | undefined {
  return listOnward(states, id)[0];
}
