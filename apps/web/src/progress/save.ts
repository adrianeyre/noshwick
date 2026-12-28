import { type AvatarLook, canWear, DEFAULT_LOOK, readLook } from '../avatar/appearance.ts';

/** The version that this code writes. A later one needs a step in UPGRADES that turns this one into it. */
export const SAVE_VERSION = 4;

/** The best that the player has done in a Level that they have cleared. */
export interface LevelResult {
  readonly stars: 1 | 2 | 3;
  readonly score: number;
}

/** The best run of Endless in a World. */
export interface EndlessBest {
  readonly score: number;
  /** The Wave that the run with this Score reached. */
  readonly wave: number;
}

/** The places where a hole can wear a Cosmetic, one in each. */
export const SLOTS = ['skin', 'trail', 'rim'] as const;
export type Slot = (typeof SLOTS)[number];

/**
 * All of a player's progress. It holds nothing about who they are, where they are or which device they use.
 * Anything that this version of the game doesn't know, such as the id of a later achievement, is kept as it is.
 */
export interface Save {
  readonly version: typeof SAVE_VERSION;
  /** Every Level that has been cleared, by its id, such as "farmyard/1". */
  readonly levels: Readonly<Record<string, LevelResult>>;
  /** Coins to spend. */
  readonly coins: number;
  /** Every kind of object swallowed, in the order in which they were found. */
  readonly album: readonly string[];
  /** The ids of achievements, in the order in which they were earned. */
  readonly achievements: readonly string[];
  /** The ids of Cosmetics that the player owns, and of those in use. */
  readonly cosmetics: { readonly owned: readonly string[]; readonly worn: Readonly<Record<Slot, string | null>> };
  /** How the player's Avatar looks, and the names of the Outfits that they have bought. */
  readonly avatar: { readonly look: AvatarLook; readonly bought: readonly string[] };
  /** Every local date on which a Level was finished, such as "2026-12-24". Only how many there are matters. */
  readonly days: readonly string[];
  /** The personal best in Endless of each World, by its folder. */
  readonly endless: Readonly<Record<string, EndlessBest>>;
  /**
   * The best Score of every local date on which the Daily Challenge was cleared. All of them are kept, so that a clock
   * that is put back finds the dates that it has already had.
   */
  readonly daily: Readonly<Record<string, number>>;
}

export const NEW_SAVE: Save = {
  version: SAVE_VERSION,
  levels: {},
  coins: 0,
  album: [],
  achievements: [],
  cosmetics: { owned: [], worn: { skin: null, trail: null, rim: null } },
  avatar: { look: DEFAULT_LOOK, bought: [] },
  days: [],
  endless: {},
  daily: {},
};

/** Why a save can't be used: it is broken, or a later version of the game wrote it. */
export type SaveProblem = 'damaged' | 'newer';

export class SaveError extends Error {
  readonly problem: SaveProblem;

  constructor(problem: SaveProblem, message: string) {
    super(message);
    this.problem = problem;
  }
}

type Fields = Readonly<Record<string, unknown>>;
/** Turns the contents of a save into those of the next version. */
export type Upgrade = (save: Fields) => Fields;

/** The numbers that the Levels of a World had while it had five, and what they are now. The first two are as they were. */
const RENUMBERED: Readonly<Record<string, string>> = { 3: '5', 4: '8', 5: '10' };

/** The id that a Level from before Courses has now, such as "city/10" for "city/5". */
export function renumberLevel(id: string): string {
  const [world, number = ''] = id.split('/');
  return Object.hasOwn(RENUMBERED, number) ? `${world}/${RENUMBERED[number]}` : id;
}

/** The step from each older version to the one after it. */
const UPGRADES: Readonly<Record<number, Upgrade>> = {
  // The Avatar could not be changed before. Whatever a look doesn't say is as usual.
  1: (save) => ({ ...save, avatar: { look: {}, bought: [] } }),
  // Endless and the Daily Challenge could not be played before.
  2: (save) => ({ ...save, endless: {}, daily: {} }),
  // Each World had Levels 1 to 5, before they were spread out to leave room between them.
  3: (save) => {
    check(isFields(save['levels']), 'Levels');
    return { ...save, levels: Object.fromEntries(Object.entries(save['levels']).map(([id, result]) => [renumberLevel(id), result])) };
  },
};

function check(condition: boolean, what: string): asserts condition {
  if (!condition) throw new SaveError('damaged', `The save has something wrong with its ${what}`);
}

function isFields(value: unknown): value is Fields {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const isCount = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

function readNames(value: unknown, what: string): readonly string[] {
  check(Array.isArray(value) && value.every((each) => typeof each === 'string'), what);
  return [...new Set(value as string[])];
}

function readLevels(value: unknown): Save['levels'] {
  check(isFields(value), 'Levels');
  const entries = Object.entries(value).map(([id, result]) => {
    check(isFields(result) && [1, 2, 3].includes(result['stars'] as number) && isCount(result['score']), `result for ${id}`);
    return [id, { stars: result['stars'] as LevelResult['stars'], score: result['score'] }] as const;
  });
  return Object.fromEntries(entries);
}

function readCosmetics(value: unknown): Save['cosmetics'] {
  check(isFields(value) && isFields(value['worn']), 'Cosmetics');
  const owned = readNames(value['owned'], 'Cosmetics');
  const { worn } = value as { worn: Fields };
  const read = (slot: Slot) => {
    const id = worn[slot] ?? null;
    check(id === null || (typeof id === 'string' && owned.includes(id)), `${slot} in use`);
    return id;
  };
  return { owned, worn: { skin: read('skin'), trail: read('trail'), rim: read('rim') } };
}

/** A look is only for show, so an option that this version doesn't know is put back to the usual one instead of refused. */
function readAvatar(value: unknown): Save['avatar'] {
  check(isFields(value) && isFields(value['look']), 'Avatar');
  const bought = readNames(value['bought'], 'Outfits');
  const look = readLook(value['look']);
  return { look: canWear(look.outfit, bought) ? look : readLook({ ...look, outfit: DEFAULT_LOOK.outfit }), bought };
}

const isDate = (day: string) => /^\d{4,}-\d\d-\d\d$/.test(day);

function readDays(value: unknown): readonly string[] {
  const days = readNames(value, 'Days Played');
  check(days.every(isDate), 'Days Played');
  return days;
}

function readEndless(value: unknown): Save['endless'] {
  check(isFields(value), 'Endless');
  const entries = Object.entries(value).map(([world, best]) => {
    check(isFields(best) && isCount(best['score']) && isCount(best['wave']), `personal best for ${world}`);
    return [world, { score: best['score'], wave: best['wave'] }] as const;
  });
  return Object.fromEntries(entries);
}

function readDaily(value: unknown): Save['daily'] {
  check(isFields(value) && Object.entries(value).every(([date, score]) => isDate(date) && isCount(score)), 'Daily Challenges');
  return { ...value } as Save['daily'];
}

/** Brings a save of any older version up to `version`, one step at a time. */
export function upgrade(value: unknown, version: number = SAVE_VERSION, steps: Readonly<Record<number, Upgrade>> = UPGRADES): Fields {
  check(isFields(value) && isCount(value['version']) && value['version'] > 0, 'version');
  if (value['version'] > version) throw new SaveError('newer', `The save has version ${value['version']}, and this game reads up to ${version}`);
  let save: Fields = value;
  for (let from = value['version']; from < version; from += 1) {
    const step = steps[from];
    check(step !== undefined, 'version');
    save = { ...step(save), version: from + 1 };
  }
  return save;
}

/** Checks everything about a save of any version, and returns it as the current one. It throws a SaveError if it can't be used. */
export function readSave(value: unknown): Save {
  const save = upgrade(value);
  check(isCount(save['coins']), 'Coins');
  return {
    version: SAVE_VERSION,
    levels: readLevels(save['levels']),
    coins: save['coins'],
    album: readNames(save['album'], 'Album'),
    achievements: readNames(save['achievements'], 'achievements'),
    cosmetics: readCosmetics(save['cosmetics']),
    avatar: readAvatar(save['avatar']),
    days: readDays(save['days']),
    endless: readEndless(save['endless']),
    daily: readDaily(save['daily']),
  };
}
