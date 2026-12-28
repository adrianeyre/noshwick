import type { PlayerLevel } from '@noshwick/levels/player';
import type { Stars } from '@noshwick/simulation';
import { protection } from '../progress/protect.ts';
import { attempt } from '../storage.ts';
import { markOf, type MyLevel, nameOf, readEntry, tidyName } from './entry.ts';

/** Every Level has an entry of its own, so that damage to one never reaches another. */
const PREFIX = 'noshwick.my-level.';
export const MOST_LEVELS = 50;

/** The part of the browser's storage that this uses. */
export type LevelMemory = Pick<globalThis.Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>;

export interface MyLevelsState {
  /** The newest first. */
  readonly levels: readonly MyLevel[];
  /** How many entries can't be read. They stay as they are, in case a later version can. */
  readonly unreadable: number;
  /** The Levels whose latest changes the browser hasn't stored, because it is full or doesn't let the game store anything. They last until the page is closed. */
  readonly unsaved: ReadonlySet<string>;
}

const createId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (value) => (value % 36).toString(36)).join('');

const sameLevel = (a: MyLevel, b: MyLevel) => a.name === b.name && JSON.stringify(a.level) === JSON.stringify(b.level);

/** The Levels that the player has made. They are apart from the save, and nothing that happens to them changes it. */
export class MyLevels {
  readonly #memory: () => LevelMemory;
  readonly #protection: { ask(): Promise<void> };
  readonly #now: () => number;
  readonly #listeners = new Set<() => void>();
  /** What the browser wouldn't store. */
  readonly #held = new Map<string, MyLevel>();
  /** What the browser wouldn't delete, which must not come back while the page is open. */
  readonly #gone = new Set<string>();
  #state: MyLevelsState;

  constructor(memory: () => LevelMemory, asking: { ask(): Promise<void> } = protection, now: () => number = Date.now) {
    this.#memory = memory;
    this.#protection = asking;
    this.#now = now;
    this.#state = this.#read();
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  readonly getState = (): MyLevelsState => this.#state;

  find(id: string): MyLevel | undefined {
    return this.#state.levels.find((each) => each.id === id);
  }

  get isFull(): boolean {
    return this.#state.levels.length >= MOST_LEVELS;
  }

  /** Reads everything again, after another tab has changed something. */
  readonly refresh = (): void => this.#show();

  /** Keeps a new Level, or returns nothing if there are as many as there can be. */
  create(level: PlayerLevel, { name = '', isUnfinished = false }: { name?: string; isUnfinished?: boolean } = {}): MyLevel | undefined {
    if (this.isFull) return undefined;
    // Two that are made at the same moment still have an order.
    const made = Math.max(this.#now(), ...this.#state.levels.map((each) => each.made + 1));
    const created: MyLevel = { id: createId(), name: tidyName(name), made, level, best: null, proven: null, isUnfinished };
    this.#put(created);
    this.#show();
    void this.#protection.ask();
    return created;
  }

  /** Copies a Level with its results, because it is the same Level until somebody changes it. */
  copy(id: string, name: (original: string) => string): MyLevel | undefined {
    const original = this.find(id);
    if (!original) return undefined;
    const copy = this.create(original.level, { name: name(nameOf(original)), isUnfinished: original.isUnfinished });
    if (!copy) return undefined;
    this.#change({ ...copy, best: original.best, proven: original.proven });
    return this.find(copy.id);
  }

  /** Stores the Level as it is now. The maker does this after every change. */
  save(entry: MyLevel, level: PlayerLevel): void {
    const known = this.find(entry.id) ?? entry;
    if (JSON.stringify(known.level) !== JSON.stringify(level) || !this.find(entry.id)) this.#change({ ...known, level });
  }

  /** Takes note of whether a Level can be played as it is now. */
  mark(id: string, isUnfinished: boolean): void {
    const known = this.find(id);
    if (known && known.isUnfinished !== isUnfinished) this.#change({ ...known, isUnfinished });
  }

  rename(id: string, name: string): void {
    const known = this.find(id);
    if (known) this.#change({ ...known, name: tidyName(name) });
  }

  /** Keeps the best Stars and the best Score of a clear, which need not be of the same play. Returns whether the Score is the best so far. */
  record(id: string, level: PlayerLevel, { stars, score }: { readonly stars: Stars; readonly score: number }): boolean {
    const known = this.find(id);
    const of = markOf(level);
    // It may have been changed in another tab meanwhile.
    if (!known || markOf(known.level) !== of) return false;
    const before = known.best?.of === of ? known.best : null;
    if (!before || stars > before.stars || score > before.score) {
      this.#change({ ...known, best: { of, stars: before && before.stars > stars ? before.stars : stars, score: Math.max(score, before?.score ?? 0) } });
    }
    return score > (before?.score ?? 0);
  }

  /** Takes note that the player has cleared a Level as anybody could, so that it can be shared until it changes. */
  prove(id: string, level: PlayerLevel): void {
    const known = this.find(id);
    const proven = markOf(level);
    if (known && known.proven !== proven && markOf(known.level) === proven) this.#change({ ...known, proven });
  }

  delete(id: string): void {
    this.#held.delete(id);
    if (attempt(() => (this.#memory().removeItem(PREFIX + id), true)) === undefined) this.#gone.add(id);
    // There may be room for the others now. One that still can't be stored goes back to where it was.
    this.#held.forEach((held) => this.#put(held));
    this.#show();
  }

  /**
   * Adds the Levels of a file to those that are there. None is ever replaced: one with the same name of its own but
   * other contents becomes another Level. Returns how many there was no room for.
   */
  add(entries: readonly MyLevel[]): number {
    let left = 0;
    for (const entry of entries) {
      const { levels } = this.#read();
      if (levels.some((each) => sameLevel(each, entry))) continue;
      if (levels.length >= MOST_LEVELS) left += 1;
      else this.#put(levels.some(({ id }) => id === entry.id) ? { ...entry, id: createId() } : entry);
    }
    this.#show();
    return left;
  }

  #change(entry: MyLevel): void {
    this.#put(entry);
    this.#show();
  }

  #put(entry: MyLevel): void {
    const { id, ...stored } = entry;
    this.#gone.delete(id);
    const isStored = attempt(() => (this.#memory().setItem(PREFIX + id, JSON.stringify(stored)), true));
    if (isStored) this.#held.delete(id);
    else this.#held.set(id, entry);
  }

  #read(): MyLevelsState {
    const levels = new Map<string, MyLevel>();
    let unreadable = 0;
    const keys = attempt(() => {
      const memory = this.#memory();
      return Array.from({ length: memory.length }, (_, index) => memory.key(index) ?? '');
    });
    for (const key of (keys ?? []).filter((each) => each.startsWith(PREFIX))) {
      const id = key.slice(PREFIX.length);
      if (this.#gone.has(id)) continue;
      try {
        levels.set(id, readEntry(id, JSON.parse(this.#memory().getItem(key) ?? 'null')));
      } catch (error) {
        console.error(error);
        unreadable += 1;
      }
    }
    for (const [id, entry] of this.#held) levels.set(id, entry);
    return { levels: [...levels.values()].toSorted((a, b) => b.made - a.made || a.id.localeCompare(b.id)), unreadable, unsaved: new Set(this.#held.keys()) };
  }

  #show(): void {
    this.#state = this.#read();
    for (const listener of this.#listeners) listener();
  }
}

let opened: MyLevels | undefined;
export function getMyLevels(): MyLevels {
  if (!opened) {
    const levels = new MyLevels(() => localStorage);
    window.addEventListener('storage', ({ key }) => {
      if (key === null || key.startsWith(PREFIX)) levels.refresh();
    });
    opened = levels;
  }
  return opened;
}
