import type { Outcome, Reward } from './changes.ts';
import { BrowserDatabase, type SaveDatabase } from './database.ts';
import { NEW_SAVE, readSave, type Save, SaveError, type SaveProblem } from './save.ts';

export type Change = (save: Save) => Outcome;

export type ProgressState =
  | { readonly phase: 'loading' }
  /** `isKept` is false when the browser doesn't let the game save. */
  | { readonly phase: 'ready'; readonly save: Save; readonly isKept: boolean }
  /** What is stored can't be used, and stays as it is until the player decides. */
  | { readonly phase: 'unreadable'; readonly problem: SaveProblem; readonly stored: unknown };

/** Tells other tabs that something has been stored. */
export interface Signal {
  send(): void;
  listen(heard: () => void): void;
}

const parse = (stored: unknown): Save => (stored === undefined ? NEW_SAVE : readSave(stored));

/**
 * The player's progress. A change shows at once and is then stored in a transaction, which makes the change again on
 * whatever is stored by then. Two tabs therefore never undo each other's progress.
 */
export class Progress {
  readonly #database: SaveDatabase;
  readonly #signal: Signal | null;
  readonly #listeners = new Set<() => void>();
  readonly #rewardListeners = new Set<(rewards: readonly Reward[]) => void>();
  /** Changes that aren't stored yet. */
  #waiting: Change[] = [];
  #stored: Save = NEW_SAVE;
  #state: ProgressState = { phase: 'loading' };
  #work: Promise<void> = Promise.resolve();
  /** Set when what is stored couldn't be read. Nothing is then written, in case it can be read another day. */
  #isClosed = false;

  constructor(database: SaveDatabase, signal: Signal | null = null) {
    this.#database = database;
    this.#signal = signal;
    signal?.listen(() => void this.load());
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  readonly getState = (): ProgressState => this.#state;

  /** Calls back with everything that the player is given from now on. */
  onReward(listener: (rewards: readonly Reward[]) => void): () => void {
    this.#rewardListeners.add(listener);
    return () => this.#rewardListeners.delete(listener);
  }

  /** Resolves once everything so far is stored, or can't be. */
  settle(): Promise<void> {
    return this.#work;
  }

  /** Reads what is stored, at the start and after another tab has changed it. */
  load(): Promise<void> {
    return this.#queue(async () => {
      if (this.#isClosed) return;
      let stored: unknown;
      try {
        stored = await this.#database.read();
      } catch (error) {
        console.error(error);
        this.#isClosed = true;
        this.#show(false);
        return;
      }
      try {
        this.#stored = parse(stored);
        this.#show();
      } catch (error) {
        this.#refuse(error, stored);
      }
    });
  }

  /** Changes the progress, and returns what the player was given for it. Nothing happens until it has been read. */
  change(change: Change): readonly Reward[] {
    if (this.#state.phase !== 'ready') return [];
    const { save, rewards } = change(this.#state.save);
    if (save === this.#state.save) return [];
    this.#waiting.push(change);
    this.#show(this.#state.isKept);
    void this.#queue(() => this.#store());
    if (rewards.length > 0) for (const listener of this.#rewardListeners) listener(rewards);
    return rewards;
  }

  /** Starts again from a save, such as a new or an imported one. What was stored is set aside on the device, not deleted. */
  replace(save: Save): Promise<void> {
    return this.#queue(async () => {
      this.#waiting = [];
      this.#stored = save;
      try {
        await this.#database.replace(save);
        this.#isClosed = false;
        this.#show();
        this.#signal?.send();
      } catch (error) {
        console.error(error);
        this.#show(false);
      }
    });
  }

  async #store(): Promise<void> {
    // They may have been stored together with an earlier one.
    const changes = [...this.#waiting];
    if (changes.length === 0 || this.#isClosed) return;
    let found: unknown;
    try {
      this.#stored = await this.#database.update((stored) => {
        found = stored;
        return changes.reduce((save, change) => change(save).save, parse(stored));
      });
      this.#waiting = this.#waiting.slice(changes.length);
      this.#show();
      this.#signal?.send();
    } catch (error) {
      if (error instanceof SaveError) {
        this.#refuse(error, found);
        return;
      }
      console.error(error);
      // The device may be full. The player is told and can go on, and the next change tries again with all of them.
      this.#show(false);
    }
  }

  #refuse(error: unknown, stored: unknown): void {
    console.error(error);
    this.#waiting = [];
    this.#tell({ phase: 'unreadable', problem: error instanceof SaveError ? error.problem : 'damaged', stored });
  }

  #show(isKept = true): void {
    this.#tell({ phase: 'ready', save: this.#waiting.reduce((save, change) => change(save).save, this.#stored), isKept });
  }

  #tell(state: ProgressState): void {
    this.#state = state;
    for (const listener of this.#listeners) listener();
  }

  /** Does one thing after another. None of them throws. */
  #queue(act: () => Promise<void>): Promise<void> {
    this.#work = this.#work.then(act);
    return this.#work;
  }
}

function createSignal(): Signal | null {
  if (!('BroadcastChannel' in globalThis)) return null;
  const channel = new BroadcastChannel('noshwick-progress');
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- a channel never leaves its origin
  return { send: () => channel.postMessage('stored'), listen: (heard) => channel.addEventListener('message', heard) };
}

/** Made when the page opens, so that nothing else needs a browser. */
let opened: Progress | undefined;
export function getProgress(): Progress {
  if (!opened) {
    opened = new Progress(new BrowserDatabase(), createSignal());
    void opened.load();
  }
  return opened;
}
