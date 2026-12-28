import { type PlayerLevel, readPlayerLevel, readTitle } from '@noshwick/levels/player';
import { download } from '../progress/file.ts';
import { SaveError } from '../progress/save.ts';
import { text } from '../text.ts';
import { type MyLevel, readEntry } from './entry.ts';
import { readReceived, RefusedLevel } from './received.ts';
import { getMyLevels, MOST_LEVELS } from './store.ts';

const GAME = 'noshwick';
/** Far more than any Player Level needs. A larger file is something else, and reading it could stop the page. */
const MOST_BYTES = 100_000;

/** The player's Levels as a file with their progress has them, with their private names, because that file is only for the player. */
export function listForFile(): readonly MyLevel[] {
  return getMyLevels().getState().levels;
}

/** Reads the Levels of such a file. Throws a SaveError if any can't be used. */
export function readFromFile(entries: readonly unknown[]): readonly MyLevel[] {
  if (entries.length > MOST_LEVELS) throw new SaveError('damaged', 'The file has more Levels than anybody can have');
  return entries.map((entry) => readEntry((entry as { id?: unknown } | null)?.id, entry));
}

/** What a file with one Level holds, for a player to keep or to give to somebody. The private name is left out. */
export function writeLevelFile(level: PlayerLevel): string {
  // Only what is known to belong in a Player Level gets this far.
  const { level: checked } = readPlayerLevel(level);
  return `${JSON.stringify({ game: GAME, playerLevel: checked })}\n`;
}

/** Reads a file that `writeLevelFile` made, in this version of the game or an earlier one. Throws a RefusedLevel for anything else. */
export function readLevelFile(contents: string): PlayerLevel {
  let file: unknown;
  try {
    file = JSON.parse(contents);
  } catch {
    throw new RefusedLevel('damaged', 'The file is not JSON');
  }
  const { game, playerLevel } = (file ?? {}) as { game?: unknown; playerLevel?: unknown };
  if (game !== GAME || playerLevel === undefined) throw new RefusedLevel('damaged', 'The file is not a Noshwick Level');
  return readReceived(playerLevel);
}

export async function openLevelFile(file: Pick<File, 'size' | 'text'>): Promise<PlayerLevel> {
  if (file.size > MOST_BYTES) throw new RefusedLevel('large', 'The file is too large to be a Level');
  return readLevelFile(await file.text());
}

/** Gives the player a file of one Level, to give to somebody or for when the browser doesn't store it. */
export function saveAsFile(level: PlayerLevel): void {
  download(text.myLevels.fileName(readTitle(level.title)), writeLevelFile(level));
}
