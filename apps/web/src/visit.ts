import { type Challenge, chooseChallenge } from '@noshwick/levels/daily';
import { isEndlessLevel } from '@noshwick/levels/endless';
import { LEVELS, type LevelEntry } from './levels.ts';
import { toLocalDate } from './progress/days.ts';

/** How a Level is played. */
export type Mode =
  | { readonly type: 'level' }
  | { readonly type: 'endless' }
  /** `date` is the player's calendar date when it was opened, which stays the same past midnight. */
  | { readonly type: 'daily'; readonly date: string; readonly challenge: Challenge };

export interface Visit {
  readonly level: LevelEntry;
  readonly mode: Mode;
}

export const DAILY_ADDRESS = 'daily';
export const endlessAddress = (world: string) => `endless/${world}`;

/** What today's Daily Challenge plays. */
export function findDaily(date: string): Visit | undefined {
  const challenge = chooseChallenge(date);
  const level = LEVELS.find(({ id }) => id === challenge.level);
  return level && { level, mode: { type: 'daily', date, challenge } };
}

/** What a page's address opens, such as "city/1", "endless/city" or "daily", or nothing for a screen. */
export function findVisit(address: string, now = new Date()): Visit | undefined {
  if (address === DAILY_ADDRESS) return findDaily(toLocalDate(now));
  const endless = LEVELS.find(({ id, group }) => isEndlessLevel(id) && endlessAddress(group) === address);
  if (endless) return { level: endless, mode: { type: 'endless' } };
  const level = LEVELS.find(({ id }) => id === address);
  return level && { level, mode: { type: 'level' } };
}
