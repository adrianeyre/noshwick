import { WORLDS_CACHE } from '../offline/caches.ts';

/** Seconds without any data after which a download counts as failed, so that the player can try again. */
const PATIENCE = 20;

/** The site no longer has a file, which happens when a newer version has replaced this one since the page was opened. */
export class OutdatedError extends Error {}

/** The device has no space for a file, or the browser won't keep it. */
export class NoRoomError extends Error {}

/** The part of the browser's Cache that this uses. */
export type FileCache = Pick<Cache, 'match' | 'put' | 'delete'> & { keys(): Promise<readonly { readonly url: string }[]> };

export interface Download {
  readonly signal?: AbortSignal | undefined;
  /** Told how many more bytes have arrived. */
  readonly onBytes?: (count: number) => void;
  /** Whether a file that the device has no room for is a failure. Otherwise it lasts as long as the page. */
  readonly mustKeep?: boolean | undefined;
}

/**
 * Keeps downloaded files on the device, so that they open without the network. Each file is known by its address,
 * which changes with its contents, so what is read is always the version that was asked for.
 */
export class Storage {
  readonly #open: () => Promise<FileCache | null>;
  readonly #fetch: typeof fetch;
  /** Files that the browser wouldn't keep, for as long as the page is open, and those that it is about to keep. */
  readonly #memory = new Map<string, Blob>();
  /** Files that are on their way, so that a Level that opens early doesn't ask for them again. */
  readonly #arriving = new Map<string, Promise<Blob>>();
  #cache: Promise<FileCache | null> | undefined;

  constructor(open: () => Promise<FileCache | null>, fetcher: typeof fetch) {
    this.#open = open;
    this.#fetch = fetcher;
  }

  /** The addresses of every file that is there, without the site's own. */
  async list(): Promise<ReadonlySet<string>> {
    return new Set([...(await this.listKept()), ...this.#memory.keys()]);
  }

  /** The same, without those that are gone once the page closes. */
  async listKept(): Promise<ReadonlySet<string>> {
    const requests = (await (await this.#getCache())?.keys()) ?? [];
    return new Set(requests.map(({ url }) => new URL(url).pathname));
  }

  /** Whether the browser lets the game keep files at all, which it may not in a private window. */
  async canKeep(): Promise<boolean> {
    return (await this.#getCache()) !== null;
  }

  /** Reads a file, which is downloaded if it isn't on the device. With `keep`, it then stays there. */
  async read(url: string, { keep = false }: { keep?: boolean } = {}): Promise<ArrayBuffer> {
    const cache = await this.#getCache();
    const known = this.#memory.get(url) ?? (await cache?.match(url));
    if (known) return known.arrayBuffer();
    const file = await this.#request(url, {});
    if (keep) await this.#keep(url, file);
    return file.arrayBuffer();
  }

  /** Downloads a file and keeps it. Nothing is kept of a file that arrives only in part. */
  async download(url: string, options: Download): Promise<void> {
    // Something else, such as the Avatar on the Map, may have brought it since the list of missing files was made.
    const kept = this.#memory.has(url) ? undefined : await (await this.#getCache())?.match(url);
    if (kept) options.onBytes?.((await kept.blob()).size);
    else await this.#keep(url, await this.#request(url, options), options.mustKeep);
  }

  /** Gets a file, once for everything that asks for it at the same time. */
  async #request(url: string, options: Download): Promise<Blob> {
    for (let other = this.#arriving.get(url); other; other = this.#arriving.get(url)) {
      // One that is on its way may be stopped, which is no reason to do without it.
      // oxlint-disable-next-line no-await-in-loop -- there is only another if this one was stopped
      const arrived = await other.catch(() => undefined);
      if (arrived) {
        options.onBytes?.(arrived.size);
        return arrived;
      }
    }
    const held = this.#memory.get(url);
    if (held) {
      options.onBytes?.(held.size);
      return held;
    }
    const file = this.#receive(url, options);
    this.#arriving.set(url, file);
    try {
      return await file;
    } finally {
      if (this.#arriving.get(url) === file) this.#arriving.delete(url);
    }
  }

  /** Deletes every other file, such as those that a newer version of a World has replaced. */
  async keepOnly(urls: ReadonlySet<string>): Promise<void> {
    const cache = await this.#getCache();
    const old = [...(await this.list())].filter((url) => !urls.has(url));
    for (const url of old) this.#memory.delete(url);
    await Promise.all(old.map((url) => cache?.delete(url)));
  }

  #getCache(): Promise<FileCache | null> {
    // Blocked storage only means that everything is downloaded again at the next visit.
    this.#cache ??= this.#open().catch(() => null);
    return this.#cache;
  }

  async #keep(url: string, file: Blob, mustKeep = false): Promise<void> {
    const wasHeld = this.#memory.has(url);
    // Whoever asks for it meanwhile gets this one.
    this.#memory.set(url, file);
    try {
      const cache = await this.#getCache();
      if (cache) {
        await cache.put(url, new Response(file));
        // A private window in Safari can accept a file and then not have it.
        if (await cache.match(url)) {
          this.#memory.delete(url);
          return;
        }
      }
    } catch {
      // The device is full.
    }
    if (!mustKeep) return;
    if (!wasHeld) this.#memory.delete(url);
    throw new NoRoomError(`There is no room for ${url}`);
  }

  async #receive(url: string, { signal, onBytes }: Download): Promise<Blob> {
    const controller = new AbortController();
    const stop = () => controller.abort(signal?.reason);
    if (signal?.aborted) stop();
    signal?.addEventListener('abort', stop);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const wait = () => {
      clearTimeout(timer);
      timer = setTimeout(() => controller.abort(new Error(`${url} stopped arriving`)), PATIENCE * 1000);
    };
    try {
      wait();
      const response = await this.#fetch(url, { signal: controller.signal });
      // Some servers answer with a page instead of an error.
      const isPage = response.headers.get('content-type')?.startsWith('text/html') ?? false;
      if (response.status === 404 || (response.ok && isPage)) throw new OutdatedError(`${url} is no longer there`);
      if (!response.ok || !response.body) throw new Error(`${url} could not be downloaded: ${response.status}`);
      const parts: Uint8Array<ArrayBuffer>[] = [];
      const reader = response.body.getReader();
      for (;;) {
        // oxlint-disable-next-line no-await-in-loop -- the parts arrive one after another
        const { done, value } = await reader.read();
        if (done) return new Blob(parts, { type: response.headers.get('content-type') ?? '' });
        wait();
        parts.push(value);
        onBytes?.(value.byteLength);
      }
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', stop);
    }
  }
}

/** While developing, a file keeps its address when it changes, so keeping it would show the old one. */
async function openCache(): Promise<FileCache | null> {
  return import.meta.env.DEV || !('caches' in globalThis) ? null : caches.open(WORLDS_CACHE);
}

export const storage = new Storage(openCache, (...request) => fetch(...request));
