import type { LevelEntry } from '../levels.ts';
import { type CourseState, findNext, listOnward, readCourses } from '../progress/campaign.ts';
import { renumberLevel, type Save } from '../progress/save.ts';
import { quality } from '../quality/quality.ts';
import { downloads } from './download.ts';

const LAST = 'noshwick.last-played';
/** Where it was kept before Courses, when most Levels had other numbers. */
const OLD_LAST = 'noshwick.last-level';
/** How many Levels are fetched ahead of the player. */
const AHEAD = 2;
/** Milliseconds to wait where the browser can't say when it has nothing else to do. */
const DELAY = 1000;

export function rememberLevel(id: string): void {
  try {
    localStorage.setItem(LAST, id);
    localStorage.removeItem(OLD_LAST);
  } catch {
    // The next visit then goes by what has been cleared.
  }
}

export function readLastLevel(): string | null {
  try {
    const old = localStorage.getItem(OLD_LAST);
    return localStorage.getItem(LAST) ?? (old === null ? null : renumberLevel(old));
  } catch {
    return null;
  }
}

/** Whether the player pays for data or has asked the browser to use less. Not every browser says. */
export function savesData(): boolean {
  const { connection } = navigator as Navigator & { connection?: { readonly saveData?: boolean; readonly type?: string } };
  return connection?.saveData === true || connection?.type === 'cellular';
}

/** The next two Levels after the one that was last played, or the first two to play if there is none. */
export function findAhead(states: readonly CourseState[], last: string | null): readonly LevelEntry[] {
  const isKnown = states.some(({ course }) => course.levels.some(({ id }) => id === last));
  if (last !== null && isKnown) return listOnward(states, last).slice(0, AHEAD);
  const next = findNext(states, null);
  return next ? [next, ...listOnward(states, next.id)].slice(0, AHEAD) : [];
}

const listDownloads = (levels: readonly LevelEntry[]) => (savesData() ? [] : levels.map((level) => downloads.get(level, quality.getLevel())));

/** Downloads a Level now, and then the next two while it is played. `everything` is whether all Levels are unlocked. */
export function openDownload(download: ReturnType<typeof downloads.get>, save: Save | null, everything: boolean): void {
  downloads.open(download, save ? listDownloads(findAhead(readCourses(save, { everything }), readLastLevel())) : []);
}

/**
 * Downloads the Levels that the player needs next while they look at something else: the one that they are offered, and
 * the two after the last one played, which for most players are the same. It waits until the page has nothing else to do.
 * Returns a way to call it off.
 */
export function prepareNextLevels(next: LevelEntry | undefined, save: Save, everything: boolean): () => void {
  const start = () => {
    const ahead = findAhead(readCourses(save, { everything }), readLastLevel());
    downloads.prepare(listDownloads([...new Set([...(next ? [next] : []), ...ahead])]));
  };
  if (!('requestIdleCallback' in window)) {
    const timer = setTimeout(start, DELAY);
    return () => clearTimeout(timer);
  }
  const request = requestIdleCallback(start);
  return () => cancelIdleCallback(request);
}
