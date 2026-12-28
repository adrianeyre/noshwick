import type { Detail } from '@noshwick/models';
import { avatarParts } from '../avatar/appearance.ts';
import { readPlayersLook } from '../avatar/player.ts';
import type { LevelEntry } from '../levels.ts';
import { connection } from '../offline/connection.ts';
import { updates } from '../offline/updates.ts';
import { kept } from './kept.ts';
import { NoRoomError, OutdatedError, storage, type Storage } from './storage.ts';
import { CURRENT_URLS, FIRST_LEVEL, listEverything, listFiles, type NeededFile } from './worlds.ts';

/** How many files download at once. */
const AT_ONCE = 6;

export type DownloadStatus =
  /** `checking` is before it is known what is missing, and `stopped` until it starts again. */
  | { readonly phase: 'checking' | 'stopped' | 'ready' }
  | { readonly phase: 'downloading'; readonly done: number; readonly total: number; /** How far the simplest models are, and whether the Level can open with them. Only the first Level of all has this. */ readonly early?: Early }
  | {
      readonly phase: 'failed';
      /** `outdated` means that the site has a newer version, which only reloading the page can open, and `full` that the device has no room. */
      readonly reason: 'network' | 'outdated' | 'full';
      /** Whether a Level can be played all the same with the files that are there, with less detail. */
      readonly opens: boolean;
    };

interface Early {
  readonly done: number;
  readonly total: number;
  readonly isReady: boolean;
}

export interface DownloadNeeds {
  readonly files: readonly NeededFile[];
  /** Everything in this version of the site. Older files are deleted once these are on the device. */
  readonly current: ReadonlySet<string>;
  /** Gets the code that plays a Level, which must also be there before the network goes. */
  readonly prepare: () => Promise<unknown>;
  /** Whether it can open with the simplest models, while better ones are on their way. */
  readonly opensEarly?: boolean;
  /** Whether every file must stay on the device, for a download that is too large to hold in memory. Older files then make room for it first. */
  readonly mustKeep?: boolean;
  /** Whether older files can go. They stay while a newer version of the site is on its way, whose files look old to this one. */
  readonly mayClean?: () => Promise<boolean>;
  /** Told whether the network works. */
  readonly onNetwork?: (arrived: boolean) => void;
  /** Told once everything is there. */
  readonly onReady?: () => void;
}

const sum = (files: Iterable<NeededFile>) => [...files].reduce((total, { bytes }) => total + bytes, 0);

function explain(error: unknown): 'network' | 'outdated' | 'full' {
  if (error instanceof OutdatedError) return 'outdated';
  return error instanceof NoRoomError ? 'full' : 'network';
}

/**
 * Brings what a Level needs, or everything, to the device. It is ready only when every file of this version is there, so a
 * Level is never opened with files from two versions. After a failure it carries on from the files that had arrived.
 */
export class FilesDownload {
  readonly #storage: Storage;
  readonly #needs: DownloadNeeds;
  readonly #listeners = new Set<() => void>();
  #status: DownloadStatus = { phase: 'stopped' };
  #running: AbortController | null = null;

  constructor(from: Storage, needs: DownloadNeeds) {
    this.#storage = from;
    this.#needs = needs;
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  readonly getStatus = (): DownloadStatus => this.#status;

  get isRunning(): boolean {
    return this.#running !== null;
  }

  /** Bytes of all of it, and of what will still be there after the page closes. */
  async measure(): Promise<{ readonly done: number; readonly total: number }> {
    const { files } = this.#needs;
    const present = await this.#storage.listKept();
    return { done: sum(files.filter(({ url }) => present.has(url))), total: sum(files) };
  }

  /** Starts, or starts again after a failure. It does nothing while running, or once a Level is ready. */
  async start(): Promise<void> {
    if (this.#running || (this.#status.phase === 'ready' && !this.#needs.mustKeep)) return;
    const running = new AbortController();
    this.#running = running;
    this.#show({ phase: 'checking' });
    let status: DownloadStatus;
    try {
      const prepared = this.#needs.prepare();
      await Promise.all([prepared, this.#downloadMissing(running, prepared)]);
      status = { phase: 'ready' };
    } catch (error) {
      if (!running.signal.aborted) console.error(error);
      const reason = explain(error);
      if (reason === 'network' && !running.signal.aborted) this.#needs.onNetwork?.(false);
      status = { phase: 'failed', reason, opens: reason !== 'outdated' && (await this.#canOpen()) };
    }
    // Stopping has already shown its own status, and another start may have followed.
    if (this.#running !== running) return;
    running.abort();
    this.#running = null;
    if (status.phase === 'ready') this.#needs.onReady?.();
    this.#show(status);
  }

  /** Stops for now. Files that have arrived stay. */
  stop(): void {
    if (!this.#running) return;
    this.#running.abort();
    this.#running = null;
    this.#show({ phase: 'stopped' });
  }

  /** Finds out whether the files on the device are enough to play with. */
  async #canOpen(): Promise<boolean> {
    try {
      await this.#needs.prepare();
    } catch {
      return false;
    }
    const present = await this.#storage.list();
    const basic = this.#needs.files.filter((file) => file.basic);
    return basic.length > 0 && basic.every(({ url }) => present.has(url));
  }

  async #clean(): Promise<void> {
    if (await (this.#needs.mayClean?.() ?? true)) await this.#storage.keepOnly(this.#needs.current);
  }

  async #downloadMissing({ signal }: AbortController, prepared: Promise<unknown>): Promise<void> {
    const { files, opensEarly = false, mustKeep = false } = this.#needs;
    if (mustKeep) await this.#clean();
    const present = await (mustKeep ? this.#storage.listKept() : this.#storage.list());
    const missing = files.filter(({ url }) => !present.has(url));
    if (missing.length > 0) {
      const total = sum(files);
      let done = total - sum(missing);
      const waiting = new Set(missing.filter(({ basic }) => basic));
      const basic = { done: 0, total: sum(files.filter((file) => file.basic)) };
      basic.done = basic.total - sum(waiting);
      let finish: (() => void) | undefined;
      const simplest = new Promise<void>((resolve) => (finish = resolve));
      const settle = (file: NeededFile) => {
        if (!waiting.delete(file)) return;
        show();
        if (waiting.size === 0) finish?.();
      };
      let isPrepared = false;
      let last = '';
      const show = () => {
        const early = opensEarly && { early: { done: Math.min(basic.done, basic.total), total: basic.total, isReady: isPrepared && waiting.size === 0 } };
        // A percent at a time is all that can be seen.
        const seen = [done / Math.max(total, 1), early && early.early.done / Math.max(basic.total, 1)].map((share) => Math.floor(Number(share) * 100)).join() + (early && early.early.isReady);
        if (signal.aborted || seen === last) return;
        last = seen;
        this.#show({ phase: 'downloading', done: Math.min(done, total), total, ...early });
      };
      show();
      // A failure is dealt with where the download as a whole waits for it.
      prepared.then(
        () => {
          isPrepared = true;
          if (this.#status.phase === 'downloading') show();
        },
        () => {},
      );
      // The simplest models come before the rest, because they are enough if the connection is lost.
      const queue = missing.toSorted((a, b) => Number(b.basic ?? false) - Number(a.basic ?? false)).values();
      const work = async () => {
        for (const file of queue) {
          const { url, optional, basic: isBasic } = file;
          // Nothing else may hold up the code and the simplest models that the first Level waits for.
          // oxlint-disable-next-line no-await-in-loop -- each worker takes one file after another
          if (opensEarly && !isBasic) await Promise.all([prepared, waiting.size > 0 && simplest]);
          if (signal.aborted) return;
          try {
            // oxlint-disable-next-line no-await-in-loop -- each worker takes one file after another
            await this.#storage.download(url, {
              signal,
              mustKeep,
              onBytes: (count) => {
                this.#needs.onNetwork?.(true);
                done += count;
                if (isBasic) basic.done += count;
                show();
              },
            });
            settle(file);
          } catch (error) {
            if (!optional) {
              // The simplest models that are still on their way are enough to play with.
              // oxlint-disable-next-line no-await-in-loop -- each worker takes one file after another
              if (!isBasic && waiting.size > 0) await simplest;
              throw error;
            }
            settle(file);
          }
        }
      };
      await Promise.all(Array.from({ length: AT_ONCE }, work));
    }
    if (!signal.aborted) await this.#clean();
  }

  #show(status: DownloadStatus): void {
    this.#status = status;
    for (const listener of this.#listeners) listener();
  }
}

/**
 * Every download that this visit has asked for. Only one runs at a time: the Level being opened, then those that are
 * likely to be played after it, and then everything, if the player has asked for that.
 */
export class Downloads {
  readonly #create: (level: LevelEntry, quality: Detail) => FilesDownload;
  readonly #extra: () => string;
  readonly #known = new Map<string, FilesDownload>();
  #ahead: readonly FilesDownload[] = [];
  #everything: FilesDownload | null = null;

  /** `extra` names whatever else decides which files a Level needs, such as what the Avatar wears. */
  constructor(create: (level: LevelEntry, quality: Detail) => FilesDownload, extra = () => '') {
    this.#create = create;
    this.#extra = extra;
  }

  get(level: LevelEntry, quality: Detail): FilesDownload {
    // The kinds of a Level that the player has made can change while it keeps its name.
    const key = `${level.id} ${quality} ${this.#extra()} ${level.kinds?.objects.join() ?? ''}`;
    const download = this.#known.get(key) ?? this.#create(level, quality);
    this.#known.set(key, download);
    return download;
  }

  /** Downloads a Level now, instead of anything else, and then those ahead of it. */
  open(wanted: FilesDownload, ahead: readonly FilesDownload[] = []): void {
    this.#ahead = ahead;
    this.#stopOthers(wanted);
    void this.#run(wanted);
  }

  /** Downloads Levels ahead of time, one after another, unless something is on its way already. */
  prepare(ahead: readonly FilesDownload[]): void {
    this.#ahead = ahead;
    this.#goOn();
  }

  /** Downloads everything. A Level that is opened meanwhile comes first, and this then goes on by itself. */
  startEverything(everything: FilesDownload): void {
    // It may have been for another quality.
    this.stopEverything(everything);
    this.#everything = everything;
    this.#stopOthers(everything);
    void this.#run(everything);
  }

  /** Stops it, unless it is the one that is still wanted. */
  stopEverything(wanted?: FilesDownload): void {
    if (this.#everything === wanted) return;
    this.#everything?.stop();
    this.#everything = null;
  }

  #stopOthers(wanted: FilesDownload): void {
    for (const other of [...this.#known.values(), this.#everything]) if (other !== wanted) other?.stop();
  }

  async #run(download: FilesDownload): Promise<void> {
    await download.start();
    const { phase } = download.getStatus();
    if (phase === 'ready') this.#goOn();
    // The player has been told, and decides whether to try again.
    else if (phase === 'failed' && download === this.#everything) this.#everything = null;
  }

  #goOn(): void {
    const everything = this.#everything ? [this.#everything] : [];
    if ([...this.#known.values(), ...everything].some(({ isRunning }) => isRunning)) return;
    const next = [...this.#ahead, ...everything].find((download) => download.getStatus().phase !== 'ready');
    if (next) void this.#run(next);
  }
}

/** Gets the code that plays a Level. The Map opens without it, because it is most of the first download. */
export async function loadPlay() {
  const [play] = await Promise.all([import('../play/PlayScreen.tsx'), import('../models/load.ts').then(({ prepareModels }) => prepareModels())]);
  return play;
}

const SHARED = {
  current: CURRENT_URLS,
  prepare: loadPlay,
  mayClean: () => updates.isNewest(),
  onNetwork: (arrived: boolean) => connection.report(arrived),
};

export const downloads = new Downloads(
  (level, quality) => new FilesDownload(storage, { ...SHARED, files: listFiles(level, quality), opensEarly: level.id === FIRST_LEVEL, ...(!level.kinds && { onReady: () => kept.addLevel(level.id) }) }),
  () => avatarParts(readPlayersLook()).map(({ name }) => name).join(),
);

const everything = new Map<Detail, FilesDownload>();

/** The download of everything at a quality level, which goes on while the player is elsewhere. */
export function getEverything(quality: Detail): FilesDownload {
  const download = everything.get(quality) ?? new FilesDownload(storage, { ...SHARED, files: listEverything(quality), mustKeep: true, onReady: () => kept.addEverything(quality) });
  everything.set(quality, download);
  return download;
}
