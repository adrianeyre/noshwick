import { describe, expect, test, vi } from 'vitest';
import { OutdatedError, Storage } from '../../src/worlds/storage.ts';
import { createCache } from './cache.ts';

const answer = (contents: string) => vi.fn(async () => new Response(contents));
const readText = async (storage: Storage, url: string) => new TextDecoder().decode(await storage.read(url));

/** A connection on which nothing ever arrives. */
const silent: typeof fetch = (_, options) => new Promise((_resolve, reject) => options?.signal?.addEventListener('abort', () => reject(options.signal!.reason)));

describe('files on the device', () => {
  test('are read without the network', async () => {
    const network = vi.fn(async () => Promise.reject(new TypeError('offline')));
    const storage = new Storage(async () => createCache({ '/barn.glb': 'barn' }), network);

    expect(await readText(storage, '/barn.glb')).toBe('barn');
    expect(network).not.toHaveBeenCalled();
    await expect(storage.read('/cow.glb')).rejects.toThrow('offline');
  });

  test('stay only when asked for', async () => {
    const cache = createCache();
    const storage = new Storage(async () => cache, answer('cow'));

    await storage.read('/cow.glb');
    expect(cache.files.size).toBe(0);
    await storage.read('/cow.glb', { keep: true });
    expect([...(await storage.list())]).toEqual(['/cow.glb']);
  });

  test.each([
    ['has no storage', async () => null],
    ['blocks its storage', async () => Promise.reject(new DOMException('blocked', 'SecurityError'))],
    ['only pretends to keep files', async () => ({ ...createCache(), put: async () => {} })],
    ['is full', async () => ({ ...createCache(), put: async () => Promise.reject(new DOMException('full', 'QuotaExceededError')) })],
  ])('last as long as the page if the device %s', async (_, open) => {
    const network = answer('cow');
    const storage = new Storage(open, network);

    await storage.download('/cow.glb', {});

    expect([...(await storage.list())]).toEqual(['/cow.glb']);
    expect(await readText(storage, '/cow.glb')).toBe('cow');
    expect(network).toHaveBeenCalledTimes(1);
    await storage.keepOnly(new Set());
    expect((await storage.list()).size).toBe(0);
  });
});

describe('a file that is on its way', () => {
  test('is not asked for again by a Level that opens before it has arrived', async () => {
    const network = vi.fn(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
      return new Response('cow');
    });
    const storage = new Storage(async () => createCache(), network);
    const downloading = storage.download('/cow.glb', {});
    await vi.waitFor(() => expect(network).toHaveBeenCalled());

    expect(await readText(storage, '/cow.glb')).toBe('cow');
    await downloading;

    expect(network).toHaveBeenCalledTimes(1);
  });

  test('is downloaded once when it is read and downloaded at the same moment, and also just after', async () => {
    const cache = createCache({});
    const fetcher = answer('barn');
    const storage = new Storage(async () => cache, fetcher);
    const onBytes = vi.fn();

    await Promise.all([storage.read('/barn.glb', { keep: true }), storage.download('/barn.glb', { onBytes })]);
    await storage.download('/barn.glb', { onBytes });

    expect(fetcher).toHaveBeenCalledOnce();
    expect(onBytes.mock.calls).toEqual([[4], [4]]);
    expect([...cache.files.keys()]).toEqual(['/barn.glb']);
  });

  test('is asked for again if its download is stopped', async () => {
    const stop = new AbortController();
    const network = vi.fn<typeof fetch>(async () => new Response('cow')).mockImplementationOnce(silent);
    const storage = new Storage(async () => createCache(), network);
    const downloading = storage.download('/cow.glb', { signal: stop.signal });
    downloading.catch(() => {});
    await vi.waitFor(() => expect(network).toHaveBeenCalled());

    const reading = readText(storage, '/cow.glb');
    stop.abort(new Error('stopped'));

    expect(await reading).toBe('cow');
    await expect(downloading).rejects.toThrow('stopped');
  });
});

describe('a download', () => {
  test('says how much has arrived', async () => {
    const counts: number[] = [];
    await new Storage(async () => createCache(), answer('barn')).download('/barn.glb', { onBytes: (count) => counts.push(count) });
    expect(counts).toEqual([4]);
  });

  test('keeps nothing of a file that arrives only in part', async () => {
    const cache = createCache();
    let sent = false;
    const broken = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (sent) controller.error(new TypeError('connection lost'));
        else controller.enqueue(new TextEncoder().encode('ba'));
        sent = true;
      },
    });
    const storage = new Storage(async () => cache, async () => new Response(broken));

    await expect(storage.download('/barn.glb', {})).rejects.toThrow('connection lost');
    expect(cache.files.size).toBe(0);
  });

  test('knows a file that a newer version of the site has replaced', async () => {
    const missing = new Storage(async () => null, async () => new Response('Not found', { status: 404 }));
    const page = new Storage(async () => null, async () => new Response('<!doctype html>', { headers: { 'content-type': 'text/html; charset=utf-8' } }));
    const broken = new Storage(async () => null, async () => new Response('', { status: 503 }));

    await expect(missing.download('/barn.glb', {})).rejects.toThrow(OutdatedError);
    await expect(page.download('/barn.glb', {})).rejects.toThrow(OutdatedError);
    await expect(broken.download('/barn.glb', {})).rejects.toThrow('503');
  });

  test('fails when nothing arrives for a long time, instead of waiting for ever', async () => {
    vi.useFakeTimers();
    try {
      const failed = expect(new Storage(async () => null, silent).download('/barn.glb', {})).rejects.toThrow('stopped arriving');
      await vi.advanceTimersByTimeAsync(21_000);
      await failed;
    } finally {
      vi.useRealTimers();
    }
  });
});
