import type { Detail } from '@noshwick/models';
import { attempt, type Memory } from '../storage.ts';
import { ORDER } from '../progress/campaign.ts';
import { findPlayable, type NeededFile } from './worlds.ts';

const KEY = 'noshwick.downloaded';

interface Downloaded {
  /** The Levels that have been on the device. */
  readonly levels: readonly string[];
  /** The quality at which everything was, if it ever was. */
  readonly everything: Detail | null;
}

const NOTHING: Downloaded = { levels: [], everything: null };

/**
 * Remembers what has been downloaded. An update that found the device full, or a browser that needed space, can take some
 * of it away, and the player should not find that out on a train.
 */
export class Kept {
  readonly #memory: () => Memory;

  constructor(memory: () => Memory) {
    this.#memory = memory;
  }

  read(): Downloaded {
    return attempt(() => ({ ...NOTHING, ...(JSON.parse(this.#memory().getItem(KEY) ?? '{}') as Partial<Downloaded>) })) ?? NOTHING;
  }

  addLevel(id: string): void {
    const { levels, everything } = this.read();
    if (!levels.includes(id)) this.#write({ levels: [...levels, id], everything });
  }

  addEverything(quality: Detail): void {
    this.#write({ levels: ORDER.map(({ id }) => id), everything: quality });
  }

  #write(downloaded: Downloaded): void {
    attempt(() => this.#memory().setItem(KEY, JSON.stringify(downloaded)));
  }
}

export const kept = new Kept(() => localStorage);

/** What was on the device and has to be downloaded again. */
export type Lost = { readonly type: 'levels'; readonly count: number } | { readonly type: 'everything' };

/** `files` are all that everything needs at the quality that the player has now. */
export function findLost({ levels, everything }: Downloaded, quality: Detail, files: readonly NeededFile[], present: ReadonlySet<string>): Lost | null {
  if (everything === quality) return files.every(({ url }) => present.has(url)) ? null : { type: 'everything' };
  const playable = findPlayable(present);
  const count = ORDER.filter(({ id }) => levels.includes(id) && !playable.has(id)).length;
  return count > 0 ? { type: 'levels', count } : null;
}
