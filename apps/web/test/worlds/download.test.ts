import { beforeEach, describe, expect, test, vi } from 'vitest';
import { type DownloadNeeds, Downloads, type DownloadStatus, FilesDownload } from '../../src/worlds/download.ts';
import type { LevelEntry } from '../../src/levels.ts';
import { Storage } from '../../src/worlds/storage.ts';
import type { NeededFile } from '../../src/worlds/worlds.ts';
import { createCache } from './cache.ts';

const FILES: readonly NeededFile[] = [{ url: '/farmyard-new.levels', bytes: 10 }, { url: '/barn-new.glb', bytes: 60 }, { url: '/cow.glb', bytes: 30 }];
const CURRENT = new Set([...FILES.map(({ url }) => url), '/tractor.glb']);

/** A network whose files can be made to fail. */
function createNetwork() {
  const failing = new Set<string>();
  /** Files that arrive only after something else has happened. */
  const held = new Map<string, Promise<void>>();
  const asked: string[] = [];
  const get = async (url: Parameters<typeof fetch>[0]) => {
    asked.push(String(url));
    await held.get(String(url));
    if (failing.has(String(url))) {
      // Long enough for the others to arrive.
      await new Promise((resolve) => setTimeout(resolve, 20));
      throw new TypeError('connection lost');
    }
    return new Response('x'.repeat(FILES.find((file) => file.url === url)?.bytes ?? 1));
  };
  return { failing, held, asked, get };
}

function open(contents: Readonly<Record<string, string>> = {}, files = FILES, prepare: () => Promise<unknown> = async () => {}, others: Partial<DownloadNeeds> = {}) {
  const cache = createCache(contents);
  const network = createNetwork();
  const download = new FilesDownload(new Storage(async () => cache, network.get), { files, current: CURRENT, prepare, ...others });
  const seen: DownloadStatus[] = [];
  download.subscribe(() => seen.push(download.getStatus()));
  return { cache, network, download, seen };
}

/** What each status said of the simplest models. */
const openings = (seen: readonly DownloadStatus[]) => seen.map((status) => status.phase === 'downloading' && status.early);

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('downloading a Level', () => {
  test('brings every file, and shows how far it is', async () => {
    const { cache, download, seen } = open();

    await download.start();

    expect(download.getStatus()).toEqual({ phase: 'ready' });
    expect([...cache.files.keys()].toSorted()).toEqual(FILES.map(({ url }) => url).toSorted());
    expect(seen[0]).toEqual({ phase: 'checking' });
    expect(seen[1]).toEqual({ phase: 'downloading', done: 0, total: 100 });
    expect(seen.at(-2)).toEqual({ phase: 'downloading', done: 100, total: 100 });
  });

  test('needs no network when everything is on the device', async () => {
    const { network, download, seen } = open(Object.fromEntries(FILES.map(({ url }) => [url, 'x'])));

    await download.start();

    expect(network.asked).toEqual([]);
    expect(seen.map(({ phase }) => phase)).toEqual(['checking', 'ready']);
  });

  test('can be tried again after a failure, and carries on from what had arrived', async () => {
    const { network, download, seen } = open();
    network.failing.add('/cow.glb');
    await download.start();
    expect(download.getStatus()).toEqual({ phase: 'failed', reason: 'network', opens: false });

    network.failing.clear();
    network.asked.length = 0;
    seen.length = 0;
    await download.start();

    expect(download.getStatus()).toEqual({ phase: 'ready' });
    expect(network.asked).toEqual(['/cow.glb']);
    expect(seen[1]).toEqual({ phase: 'downloading', done: 70, total: 100 });
  });

  test('fails too if the code that plays it cannot be fetched', async () => {
    const prepare = vi.fn<() => Promise<unknown>>().mockRejectedValueOnce(new TypeError('offline')).mockResolvedValue(undefined);
    const { download } = open({}, FILES, prepare);
    await download.start();
    expect(download.getStatus().phase).toBe('failed');
    await download.start();
    expect(download.getStatus().phase).toBe('ready');
  });

  test('opens without a file that it can do without', async () => {
    const { network, download } = open({}, [...FILES, { url: '/wizard.glb', bytes: 5, optional: true }]);
    network.failing.add('/wizard.glb');
    await download.start();
    expect(download.getStatus()).toEqual({ phase: 'ready' });
  });

  test('can be stopped, and started again', async () => {
    const { download } = open();
    const first = download.start();
    download.stop();
    expect(download.getStatus()).toEqual({ phase: 'stopped' });
    await first;
    expect(download.getStatus()).toEqual({ phase: 'stopped' });
    await download.start();
    expect(download.getStatus()).toEqual({ phase: 'ready' });
  });
});

describe('a Level without a connection', () => {
  const [level, barn, cow] = FILES as readonly [NeededFile, NeededFile, NeededFile];
  const files = [{ ...level, basic: true }, { ...barn, basic: true }, cow];

  test('opens with less detail if only better models are missing', async () => {
    const { network, download } = open({ [level.url]: 'x', [barn.url]: 'x' }, files);
    network.failing.add(cow.url);
    await download.start();
    expect(download.getStatus()).toEqual({ phase: 'failed', reason: 'network', opens: true });
  });

  test('waits for the simplest models that are still on their way when a better one fails', async () => {
    const { network, download } = open({ [level.url]: 'x' }, files);
    network.failing.add(cow.url);
    const barnIsHeld = Promise.withResolvers<void>();
    network.held.set(barn.url, barnIsHeld.promise);
    const started = download.start();
    await vi.waitFor(() => expect(network.asked).toContain(cow.url));
    await new Promise((resolve) => setTimeout(resolve, 60));
    expect(download.getStatus()).toMatchObject({ phase: 'downloading' });
    barnIsHeld.resolve();
    await started;
    expect(download.getStatus()).toEqual({ phase: 'failed', reason: 'network', opens: true });
  });

  test('does not open without one of its simplest models', async () => {
    const { network, download } = open({ [level.url]: 'x' }, files);
    network.failing.add(barn.url).add(cow.url);
    await download.start();
    expect(download.getStatus()).toEqual({ phase: 'failed', reason: 'network', opens: false });
  });

  test('has as much as possible of what it can be played with, because that comes first', async () => {
    const { network, download } = open({}, [cow, ...files.slice(0, 2)]);
    await download.start();
    expect(network.asked).toEqual([level.url, barn.url, cow.url]);
  });

  test('does not open without the code that plays it', async () => {
    const { download } = open(Object.fromEntries(FILES.map(({ url }) => [url, 'x'])), files, () => Promise.reject(new TypeError('offline')));
    await download.start();
    expect(download.getStatus()).toEqual({ phase: 'failed', reason: 'network', opens: false });
  });
});

test('older files stay while a newer version of the site is on its way', async () => {
  const cache = createCache({ '/cow-newer.glb': 'x' });
  const arrivals: boolean[] = [];
  const needs = { files: FILES, current: CURRENT, prepare: async () => {}, onNetwork: (arrived: boolean) => arrivals.push(arrived) };
  await new FilesDownload(new Storage(async () => cache, createNetwork().get), { ...needs, mayClean: async () => false }).start();
  expect(cache.files.has('/cow-newer.glb')).toBe(true);
  expect(arrivals).toContain(true);
  await new FilesDownload(new Storage(async () => cache, createNetwork().get), { ...needs, mayClean: async () => true }).start();
  expect(cache.files.has('/cow-newer.glb')).toBe(false);
});

describe('the first Level of all', () => {
  const [level, barn, cow] = FILES as readonly [NeededFile, NeededFile, NeededFile];
  const WITH_FIRST = [level, barn, { ...cow, basic: true }];

  test('brings its simplest models first, and can open before the rest is there', async () => {
    const { network, download, seen } = open({}, WITH_FIRST, undefined, { opensEarly: true });

    await download.start();

    expect(network.asked[0]).toBe('/cow.glb');
    expect(openings(seen)[1]).toEqual({ done: 0, total: 30, isReady: false });
    expect(seen).toContainEqual({ phase: 'downloading', done: expect.any(Number), total: 100, early: { done: 30, total: 30, isReady: true } });
    expect(download.getStatus()).toEqual({ phase: 'ready' });
  });

  test('waits for the code that plays a Level, which better models do not slow down', async () => {
    const code = Promise.withResolvers<void>();
    const { network, download } = open({}, WITH_FIRST, () => code.promise, { opensEarly: true });
    const finished = download.start();
    await vi.waitFor(() => expect(download.getStatus()).toMatchObject({ early: { done: 30, isReady: false } }));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(network.asked).toEqual(['/cow.glb']);

    code.resolve();
    await finished;

    expect(network.asked.toSorted()).toEqual(FILES.map(({ url }) => url).toSorted());
    expect(download.getStatus()).toEqual({ phase: 'ready' });
  });

  test('downloads nothing beside the simplest models, which would slow them down', async () => {
    const { network, download } = open({}, WITH_FIRST, undefined, { opensEarly: true });
    const cowIsHeld = Promise.withResolvers<void>();
    network.held.set('/cow.glb', cowIsHeld.promise);
    const finished = download.start();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(network.asked).toEqual(['/cow.glb']);
    cowIsHeld.resolve();
    await finished;
    expect(download.getStatus()).toEqual({ phase: 'ready' });
  });

  test('never lets it open without one of its files', async () => {
    const { network, download, seen } = open({}, WITH_FIRST, undefined, { opensEarly: true });
    network.failing.add('/cow.glb');
    await download.start();
    expect(openings(seen).some((early) => early && early.isReady)).toBe(false);
    expect(download.getStatus()).toEqual({ phase: 'failed', reason: 'network', opens: false });
  });
});

describe('a new version of a Level', () => {
  const OLD = { '/farmyard-old.levels': 'old', '/barn-old.glb': 'old', '/cow.glb': 'same', '/tractor.glb': 'from another Level' };

  test('replaces the old one, and downloads only what has changed', async () => {
    const { cache, network, download } = open(OLD);

    await download.start();

    expect(network.asked.toSorted()).toEqual(['/barn-new.glb', '/farmyard-new.levels']);
    expect([...cache.files.keys()].toSorted()).toEqual(['/barn-new.glb', '/cow.glb', '/farmyard-new.levels', '/tractor.glb']);
  });

  test('is never ready while any of its files is missing, and leaves the old one alone until then', async () => {
    const { cache, network, download, seen } = open(OLD);
    network.failing.add('/barn-new.glb');

    await download.start();

    expect(seen.map(({ phase }) => phase)).not.toContain('ready');
    expect([...cache.files.keys()]).toEqual(expect.arrayContaining(Object.keys(OLD)));
  });

  test('is known to need a reload when the site has moved on since the page was opened', async () => {
    const download = new FilesDownload(new Storage(async () => createCache(), async () => new Response('', { status: 404 })), { files: FILES, current: CURRENT, prepare: async () => {} });
    await download.start();
    expect(download.getStatus()).toEqual({ phase: 'failed', reason: 'outdated', opens: false });
  });
});

describe('downloading everything', () => {
  const mustKeep = { mustKeep: true };

  test('says how much is on the device, and carries on from there after it is stopped', async () => {
    const { network, download } = open({ '/cow.glb': 'x' }, FILES, undefined, mustKeep);
    expect(await download.measure()).toEqual({ done: 30, total: 100 });
    const first = download.start();
    download.stop();
    await first;
    expect(download.getStatus()).toEqual({ phase: 'stopped' });
    network.asked.length = 0;

    await download.start();

    expect(download.getStatus()).toEqual({ phase: 'ready' });
    expect(network.asked).not.toContain('/cow.glb');
    expect(await download.measure()).toEqual({ done: 100, total: 100 });
  });

  test('says when the device has no room, and keeps what is there', async () => {
    const { cache, download } = open({ '/cow.glb': 'x' }, FILES, undefined, mustKeep);
    const put = cache.put;
    cache.put = async (url, response) => (url === '/barn-new.glb' ? Promise.reject(new DOMException('full', 'QuotaExceededError')) : put(url, response));
    await download.start();
    expect(download.getStatus()).toMatchObject({ phase: 'failed', reason: 'full' });
    expect(cache.files.has('/cow.glb')).toBe(true);
    expect((await download.measure()).done).toBeGreaterThanOrEqual(30);

    cache.put = put;
    await download.start();
    expect(download.getStatus()).toEqual({ phase: 'ready' });
  });

  test('makes room by deleting older files before it starts', async () => {
    const { cache, network, download } = open({ '/barn-old.glb': 'old', '/tractor.glb': 'current' }, FILES, undefined, mustKeep);
    for (const { url } of FILES) network.failing.add(url);
    await download.start();
    expect([...cache.files.keys()]).toEqual(['/tractor.glb']);
  });

  test('looks again when something has gone since it was ready', async () => {
    const { cache, download } = open({}, FILES, undefined, mustKeep);
    await download.start();
    cache.files.delete('/cow.glb');
    await download.start();
    expect(cache.files.has('/cow.glb')).toBe(true);
  });
});

const [CITY, FARMYARD, SCHOOL] = ['city/1', 'farmyard/1', 'school/1'].map((id) => ({ id }) as LevelEntry) as [LevelEntry, LevelEntry, LevelEntry];
const phases = (...all: readonly FilesDownload[]) => all.map((download) => download.getStatus().phase);

describe('all the downloads of a visit', () => {
  test('run one at a time, and the Level being opened comes first', async () => {
    const downloads = new Downloads(() => open().download);
    const [city, farmyard] = [downloads.get(CITY, 'high'), downloads.get(FARMYARD, 'high')];
    downloads.prepare([city, farmyard]);
    expect(phases(city, farmyard)).toEqual(['checking', 'stopped']);

    downloads.open(farmyard);

    expect(city.getStatus().phase).toBe('stopped');
    await vi.waitFor(() => expect(farmyard.getStatus().phase).toBe('ready'));
    expect(downloads.get(FARMYARD, 'high')).toBe(farmyard);
    expect(downloads.get(FARMYARD, 'low')).not.toBe(farmyard);
    expect(city.getStatus().phase).toBe('stopped');
  });

  test('go on with the Levels ahead, one after another, once the Level being opened is there', async () => {
    const downloads = new Downloads(() => open().download);
    const [city, farmyard, school] = [CITY, FARMYARD, SCHOOL].map((each) => downloads.get(each, 'high')) as [FilesDownload, FilesDownload, FilesDownload];
    let most = 0;
    for (const each of [city, farmyard, school]) each.subscribe(() => (most = Math.max(most, [city, farmyard, school].filter(({ isRunning }) => isRunning).length)));
    downloads.open(city, [farmyard, school]);
    await vi.waitFor(() => expect(phases(city, farmyard, school)).toEqual(['ready', 'ready', 'ready']));
    expect(most).toBe(1);
  });

  test('do not go on when the connection is lost', async () => {
    const lost = open();
    for (const { url } of FILES) lost.network.failing.add(url);
    const downloads = new Downloads(({ id }) => (id === 'city/1' ? lost.download : open().download));
    const farmyard = downloads.get(FARMYARD, 'high');
    downloads.open(downloads.get(CITY, 'high'), [farmyard]);
    await vi.waitFor(() => expect(lost.download.getStatus().phase).toBe('failed'));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(farmyard.getStatus().phase).toBe('stopped');
  });

  test('let a Level go before everything, which then goes on by itself unless the player stopped it', async () => {
    const downloads = new Downloads(() => open().download);
    const everything = open({}, FILES, undefined, { mustKeep: true }).download;
    const city = downloads.get(CITY, 'high');
    downloads.startEverything(everything);
    downloads.open(city);
    expect(everything.getStatus().phase).toBe('stopped');
    await vi.waitFor(() => expect(phases(city, everything)).toEqual(['ready', 'ready']));

    const [other, farmyard] = [open({}, FILES, undefined, { mustKeep: true }).download, downloads.get(FARMYARD, 'high')];
    downloads.startEverything(other);
    downloads.stopEverything();
    downloads.open(farmyard);
    await vi.waitFor(() => expect(farmyard.getStatus().phase).toBe('ready'));
    expect(other.getStatus().phase).toBe('stopped');
  });

  test('look at a Level again when the Avatar needs other files', () => {
    let wears = 'wizard';
    const downloads = new Downloads(() => open().download, () => wears);
    const before = downloads.get(CITY, 'low');
    expect(downloads.get(CITY, 'low')).toBe(before);
    wears = 'viking';
    expect(downloads.get(CITY, 'low')).not.toBe(before);
  });
});
