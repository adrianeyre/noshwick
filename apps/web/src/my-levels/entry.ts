import { PLAYER_LEVEL_VERSION, type PlayerLevel, readPlayerLevel, readTitle } from '@noshwick/levels/player';
import type { Stars } from '@noshwick/simulation';
import { checksum } from '../progress/file.ts';
import { SaveError } from '../progress/save.ts';

/** The best results of a player in a Level of their own. */
export interface MyBest {
  readonly stars: Stars;
  readonly score: number;
  /** The Level as it was then. Once it is another Level, its results say nothing. */
  readonly of: string;
}

/** A Player Level as it is kept on the device. */
export interface MyLevel {
  readonly id: string;
  /** What the player calls it for themselves, or nothing. It is never part of a link or of a Level's own file. */
  readonly name: string;
  /** When it was made, by which the list is sorted. */
  readonly made: number;
  readonly level: PlayerLevel;
  readonly best: MyBest | null;
  /** The Level as it was when the player last cleared it as anybody could, or null. Only then can it be shared. */
  readonly proven: string | null;
  /** Whether something has to change before it can be played, as far as the Level maker knew. It is checked again before every play. */
  readonly isUnfinished: boolean;
}

/** As many characters as a private name can have. */
export const LONGEST_NAME = 40;
export const ID = /^[a-z0-9]{8}$/;

/** What a Level is as far as playing goes, so that another title makes no other Level of it. */
export function markOf(level: PlayerLevel): string {
  return checksum(JSON.stringify({ ...level, title: undefined }));
}

/** What a player sees it called: their own name for it, or its title. */
export function nameOf({ name, level }: Pick<MyLevel, 'name' | 'level'>): string {
  return name || readTitle(level.title);
}

/** The best result that still belongs to the Level as it is now. */
export function bestOf({ best, level }: MyLevel): MyBest | null {
  return best && best.of === markOf(level) ? best : null;
}

/** Whether the player has cleared the Level as it is now, without help. Another title changes nothing about that. */
export function isProven({ proven, level }: Pick<MyLevel, 'proven' | 'level'>): boolean {
  return proven === markOf(level);
}

const isCount = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 0;

function readBest(json: unknown): MyBest | null {
  const { stars, score, of } = (json ?? {}) as Partial<Record<keyof MyBest, unknown>>;
  return isCount(stars) && stars >= 1 && stars <= 3 && isCount(score) && typeof of === 'string' ? { stars: stars as Stars, score, of } : null;
}

/** Reads a Level as `writeEntry` wrote it, in this version of the game or an earlier one. Throws a SaveError if it can't be used. */
export function readEntry(id: unknown, json: unknown): MyLevel {
  const { name, made, level: stored, best, proven, isUnfinished } = (json ?? {}) as Partial<Record<keyof MyLevel, unknown>>;
  const { level, problems } = readPlayerLevel(stored);
  if (!level) {
    const { version } = (stored ?? {}) as { version?: unknown };
    if (isCount(version) && version > PLAYER_LEVEL_VERSION) throw new SaveError('newer', 'The Level is from a newer version');
    throw new SaveError('damaged', `The Level can't be read: ${problems.map(({ path, message }) => `${path.join('.')} ${message}`).join(', ')}`);
  }
  if (typeof id !== 'string' || !ID.test(id)) throw new SaveError('damaged', 'The Level has no name of its own');
  // Whatever else is wrong isn't worth losing a Level for.
  return { id, name: typeof name === 'string' ? tidyName(name) : '', made: isCount(made) ? made : 0, level, best: readBest(best), proven: typeof proven === 'string' ? proven : null, isUnfinished: isUnfinished === true };
}

export function tidyName(name: string): string {
  return name.replaceAll(/\s+/g, ' ').trim().slice(0, LONGEST_NAME).trim();
}
