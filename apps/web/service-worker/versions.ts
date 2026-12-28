import { APP_CACHE, WORLDS_CACHE } from '../src/offline/caches.ts';
import { listReplacements, type Site } from './site.ts';

/** How many files download at once. */
const AT_ONCE = 6;
/** Where a version keeps what it holds, for the one after it. */
const SITE = '/site.json';
/** Is in the cache of every version that has been in use, and not in one that never finished. */
const USED = '/used';
/** `Vary` is about how a file was sent, and what is kept has been unpacked. */
const ANY = { ignoreVary: true } as const;

/** The parts of the browser that this uses. */
export interface Browser {
  readonly caches: Pick<CacheStorage, 'open' | 'keys' | 'delete'>;
  readonly fetch: (request: string, init?: RequestInit) => Promise<Response>;
}

async function eachOf<Item>(items: readonly Item[], act: (item: Item) => Promise<void>): Promise<void> {
  const queue = items.values();
  const work = async () => {
    // oxlint-disable-next-line no-await-in-loop -- each worker takes one file after another
    for (const item of queue) await act(item);
  };
  await Promise.all(Array.from({ length: AT_ONCE }, work));
}

async function checksum(response: Response): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Keeps each version of the site on the device, whole and apart from the others. A version is ready only once all of it is
 * there, and it takes over only when no page is open or the player asks for it.
 */
export class Versions {
  readonly #site: Site;
  readonly #browser: Browser;

  constructor(site: Site, browser: Browser) {
    this.#site = site;
    this.#browser = browser;
  }

  get #name(): string {
    return APP_CACHE + this.#site.version;
  }

  /** Brings this version to the device. If it fails, the one before it stays in use and the browser tries again later. */
  async install(): Promise<void> {
    const { caches } = this.#browser;
    await caches.delete(this.#name);
    const cache = await caches.open(this.#name);
    try {
      const earlier = await this.#listOthers();
      await eachOf(Object.entries(this.#site.app), async ([url, expected]) => {
        await cache.put(url, (expected === null && (await this.#findIn(earlier, url))) || (await this.#download(url, expected)));
      });
      await cache.put(SITE, new Response(JSON.stringify(this.#site)));
      await this.#replaceLevels();
    } catch (error) {
      await caches.delete(this.#name);
      throw error;
    }
  }

  /** Puts this version into use. The one before it stays, because another tab may still have it open. */
  async activate(): Promise<void> {
    const { caches } = this.#browser;
    const before = (await this.#listUsed()).at(-1);
    await (await caches.open(this.#name)).put(USED, new Response(''));
    const names = await this.#listAll();
    // One that comes after this is being downloaded.
    const old = names.slice(0, names.indexOf(this.#name)).filter((name) => name !== before);
    await Promise.all(old.map((name) => caches.delete(name)));
  }

  /** Whether a request is for the site itself. Pages look after Levels and models themselves, so that they can show how a download is going. */
  holds(path: string): boolean {
    return path in this.#site.app || (path.startsWith('/assets/') && !/\.(glb|levels)$/.test(path));
  }

  /** Finds a file in this version, or in the one before it for a page that still has it open. */
  async find(path: string): Promise<Response | undefined> {
    return this.#findIn([this.#name, ...(await this.#listOthers()).toReversed()], path);
  }

  async #findIn(names: readonly string[], path: string): Promise<Response | undefined> {
    for (const name of names) {
      // oxlint-disable-next-line no-await-in-loop -- the first one that has it is enough
      const found = await (await this.#browser.caches.open(name)).match(path, ANY);
      if (found) return found;
    }
    return undefined;
  }

  async #listAll(): Promise<readonly string[]> {
    return (await this.#browser.caches.keys()).filter((name) => name.startsWith(APP_CACHE));
  }

  async #listOthers(): Promise<readonly string[]> {
    return (await this.#listAll()).filter((name) => name !== this.#name);
  }

  /** The other versions that have been in use, oldest first. */
  async #listUsed(): Promise<readonly string[]> {
    const names = await this.#listOthers();
    const used = await Promise.all(names.map((name) => this.#findIn([name], USED)));
    return names.filter((_, index) => used[index]);
  }

  /** `expected` is the checksum of a file whose address stays the same, which could be from another version. */
  async #download(url: string, expected: string | null): Promise<Response> {
    const response = await this.#browser.fetch(url, expected === null ? {} : { cache: 'reload' });
    // Some servers answer with a page instead of an error.
    const isWrongPage = expected === null && response.headers.get('content-type')?.startsWith('text/html');
    if (!response.ok || isWrongPage) throw new Error(`${url} could not be downloaded: ${response.status}`);
    if (expected !== null && (await checksum(response.clone())) !== expected) throw new Error(`${url} is from another version`);
    return response;
  }

  /** Brings the Levels on the device up to this version, beside the old files, so that they still open without the network after it. */
  async #replaceLevels(): Promise<void> {
    const last = (await this.#listUsed()).at(-1);
    const before = (last === undefined ? undefined : await (await this.#findIn([last], SITE))?.json()) as Partial<Site> | undefined;
    // The versions from before each Level was downloaded by itself don't say what it draws.
    if (!before?.drawn) return;
    const worlds = await this.#browser.caches.open(WORLDS_CACHE);
    const held = new Set((await worlds.keys()).map(({ url }) => new URL(url).pathname));
    let isFull = false;
    await eachOf(listReplacements(before as Site, this.#site, held), async (url) => {
      if (isFull) return;
      const response = await this.#download(url, null);
      try {
        await worlds.put(url, response);
      } catch (error) {
        // Without the space for them the player can still have the new version, and download a Level when they open it.
        if ((error as Error).name !== 'QuotaExceededError') throw error;
        isFull = true;
      }
    });
  }
}
