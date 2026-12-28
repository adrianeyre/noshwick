import type { LevelDraft } from '@noshwick/simulation';
import challenges from '../daily.json' with { type: 'json' };

/** What a variation may change about a Level. Everything else, such as where things stand, stays as it is. */
export type Changes = Partial<Pick<LevelDraft, 'targets' | 'timeLimit' | 'specialRules' | 'seed'>>;

/** One entry in the list of Daily Challenges. */
export interface Challenge {
  /** The Level that it plays, such as "city/5". */
  readonly level: string;
  /** What makes it a variation. Without this it is the Level itself. */
  readonly changes?: Changes;
}

/** Every Daily Challenge, in the order that they come round. The Bot has beaten them all. */
export const CHALLENGES = challenges as readonly Challenge[];

/** What the Bot's report calls a challenge: its Level, or a name of its own for a variation, such as "daily/city-5-bench". */
export function nameChallenge({ level, changes }: Challenge): string {
  if (!changes) return level;
  return `daily/${[level.replace('/', '-'), ...(changes.targets ?? []).map((kind) => kind.replaceAll(' ', '-'))].join('-')}`;
}

/** The contents of a Level file with a challenge's changes made to them. They must still be checked. */
export function varyLevel(json: object, { changes }: Challenge): object {
  return { ...json, ...changes };
}

const DAY = 24 * 60 * 60 * 1000;

/**
 * The challenge of a calendar date, such as "2026-12-24". It depends on nothing but the date and the list, so everyone with the same version
 * of the game gets the same one without asking a server.
 */
export function chooseChallenge(date: string, list: readonly Challenge[] = CHALLENGES): Challenge {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  // Counted in UTC, where every day is equally long.
  const days = Math.round(Date.UTC(year, month - 1, day) / DAY);
  return list[((days % list.length) + list.length) % list.length]!;
}
