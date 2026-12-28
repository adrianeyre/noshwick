import { createHash } from 'node:crypto';
import { indexLevels } from '@noshwick/levels/worlds';
import { describe, expect, test } from 'vitest';
import { listReplacements, type Site, withoutHash } from '../../service-worker/site.ts';
import { Versions } from '../../service-worker/versions.ts';

const HOME = 'https://noshwick.example';
const sha = (contents: string) => createHash('sha256').update(contents).digest('hex');
const draw = (objects: readonly string[], scenery: readonly string[]) => indexLevels(new Map([['farmyard/1', { objects: Object.fromEntries(objects.map((kind) => [kind, {}])), layout: { scenery: scenery.map((kind) => ({ kind })) } }]]));
const DRAWN = draw(['cow'], ['barn']);

/** A version of the site, in which `cow` and `code` say which of theirs it has. */
function createSite(version: string, { cow = 'aaaaaaaa', code = 'aaaaaaaa', extra = [] as string[], drawn = DRAWN } = {}): Site {
  return {
    version,
    app: { '/index.html': sha(`page ${version}`), [`/assets/index-${code}.js`]: null, '/assets/rapier-aaaaaaaa.js': null },
    assets: ['/assets/farmyard-aaaaaaaa.levels', `/assets/cow-low-${cow}.glb`, '/assets/cow-medium-aaaaaaaa.glb', '/assets/barn-low-aaaaaaaa.glb', ...extra],
    drawn,
  };
}
const LOW = ['/assets/farmyard-aaaaaaaa.levels', '/assets/cow-low-aaaaaaaa.glb', '/assets/barn-low-aaaaaaaa.glb'];

/** Caches that work like the browser's, and a network that serves one version at a time. */
function createBrowser() {
  const all = new Map<string, Map<string, Response>>();
  const network = { site: null as Site | null, asked: [] as string[], fails: '', isFull: false };
  const open = async (name: string) => {
    const files = all.get(name) ?? new Map<string, Response>();
    all.set(name, files);
    return {
      match: async (url: string) => files.get(url)?.clone(),
      put: async (url: string, response: Response) => {
        if (network.isFull && name === 'noshwick-worlds') throw new DOMException('full', 'QuotaExceededError');
        files.set(url, response);
      },
      keys: async () => [...files.keys()].map((url) => ({ url: HOME + url })),
    } as unknown as Cache;
  };
  const caches = { open, keys: async () => [...all.keys()], delete: async (name: string) => all.delete(name) };
  const fetch = async (url: string) => {
    network.asked.push(url);
    const { site, fails } = network;
    if (url === fails) throw new TypeError('connection lost');
    if (url === '/index.html') return new Response(`page ${site!.version}`);
    const exists = url in site!.app || site!.assets.includes(url);
    return new Response(exists ? url : 'Not found', { status: exists ? 200 : 404 });
  };
  const hold = async (urls: readonly string[]) => {
    const worlds = await open('noshwick-worlds');
    for (const url of urls) void worlds.put(url, new Response(url));
  };
  const held = () => [...(all.get('noshwick-worlds')?.keys() ?? [])];
  const deploy = (site: Site) => {
    network.site = site;
    network.asked.length = 0;
    return new Versions(site, { caches, fetch });
  };
  return { all, network, deploy, hold, held };
}

test('a file is known by its name whatever its contents are', () => {
  expect(withoutHash('/assets/cow-low-CIRC-aF1.glb')).toBe('/assets/cow-low.glb');
  expect(withoutHash('/assets/building-site-o4Hde_L7.levels')).toBe('/assets/building-site.levels');
});

describe('what a new version replaces', () => {
  test('is only what is on the device', () => {
    const next = createSite('2', { cow: 'bbbbbbbb' });
    expect(listReplacements(createSite('1'), next, new Set(LOW))).toEqual(['/assets/cow-low-bbbbbbbb.glb']);
    expect(listReplacements(createSite('1'), next, new Set())).toEqual([]);
  });

  test('has what was added to a Level that was complete, and not to one that was not', () => {
    const next = createSite('2', { extra: ['/assets/hen-low-aaaaaaaa.glb', '/assets/hen-medium-aaaaaaaa.glb'], drawn: draw(['cow', 'hen'], ['barn']) });
    expect(listReplacements(createSite('1'), next, new Set(LOW))).toEqual(['/assets/hen-low-aaaaaaaa.glb']);
    expect(listReplacements(createSite('1'), next, new Set(LOW.slice(1)))).toEqual([]);
  });
});

test('a Level that a new version adds is not downloaded with it, and one that it removes is forgotten', () => {
  const next = createSite('2', { extra: ['/assets/hen-low-aaaaaaaa.glb'], drawn: indexLevels(new Map([['farmyard/2', { objects: { hen: {} }, layout: {} }]])) });
  expect(listReplacements(createSite('1'), next, new Set(LOW))).toEqual([]);
});

describe('a version of the site', () => {
  test('is there whole once installed, and serves the site but not its Worlds', async () => {
    const { deploy } = createBrowser();
    const versions = deploy(createSite('1'));
    await versions.install();
    await versions.activate();
    expect(await (await versions.find('/index.html'))?.text()).toBe('page 1');
    expect(versions.holds('/assets/index-aaaaaaaa.js')).toBe(true);
    // A page of the version before asks for code that this one doesn't list.
    expect(versions.holds('/assets/index-older123.js')).toBe(true);
    expect(versions.holds('/assets/cow-low-aaaaaaaa.glb')).toBe(false);
    expect(versions.holds('/elsewhere')).toBe(false);
  });

  test('downloads only what has changed, and brings the Worlds on the device with it', async () => {
    const { deploy, network, hold, held } = createBrowser();
    const first = deploy(createSite('1'));
    await first.install();
    await first.activate();
    await hold(LOW);
    const second = deploy(createSite('2', { cow: 'bbbbbbbb', code: 'bbbbbbbb' }));
    await second.install();

    expect(network.asked.toSorted()).toEqual(['/assets/cow-low-bbbbbbbb.glb', '/assets/index-bbbbbbbb.js', '/index.html']);
    // The old files stay for the version that is still in use.
    expect(held()).toEqual([...LOW, '/assets/cow-low-bbbbbbbb.glb']);
    expect(await (await first.find('/index.html'))?.text()).toBe('page 1');
    expect(await (await second.find('/index.html'))?.text()).toBe('page 2');
  });

  test('can take the place of one that did not say what each Level draws', async () => {
    const { all, deploy, hold, held } = createBrowser();
    const first = deploy(createSite('1'));
    await first.install();
    await first.activate();
    await hold(LOW);
    all.get('noshwick-app-1')!.set('/site.json', new Response(JSON.stringify({ version: '1', app: {}, assets: LOW, worlds: {} })));
    await deploy(createSite('2', { cow: 'bbbbbbbb' })).install();
    expect(held()).toEqual(LOW);
  });

  test('is not ready if anything is missing, or from yet another version', async () => {
    const { all, deploy, network, hold } = createBrowser();
    const first = deploy(createSite('1'));
    await first.install();
    await first.activate();
    await hold(LOW);
    const next = createSite('2', { cow: 'bbbbbbbb', code: 'bbbbbbbb' });
    const second = deploy(next);
    for (const fails of ['/assets/index-bbbbbbbb.js', '/assets/cow-low-bbbbbbbb.glb']) {
      network.fails = fails;
      // oxlint-disable-next-line no-await-in-loop
      await expect(second.install()).rejects.toThrow('connection lost');
    }
    network.fails = '';
    network.site = { ...next, version: '3' };
    await expect(second.install()).rejects.toThrow('from another version');
    expect([...all.keys()]).toEqual(['noshwick-app-1', 'noshwick-worlds']);
  });

  test('is ready all the same on a device without space for its Worlds', async () => {
    const { deploy, network, hold, held } = createBrowser();
    const first = deploy(createSite('1'));
    await first.install();
    await first.activate();
    await hold(LOW);
    network.isFull = true;
    await deploy(createSite('2', { cow: 'bbbbbbbb' })).install();
    expect(held()).toEqual(LOW);
  });

  test('keeps the one before it for a tab that has it open, and nothing older', async () => {
    const { all, deploy } = createBrowser();
    for (const version of ['1', '2', '3']) {
      const code = version.repeat(8);
      const versions = deploy(createSite(version, { code }));
      // oxlint-disable-next-line no-await-in-loop
      await versions.install();
      // oxlint-disable-next-line no-await-in-loop
      await versions.activate();
      // oxlint-disable-next-line no-await-in-loop
      if (version === '3') expect(await versions.find('/assets/index-22222222.js')).toBeDefined();
    }
    expect([...all.keys()].filter((name) => name.startsWith('noshwick-app-'))).toEqual(['noshwick-app-2', 'noshwick-app-3']);
  });
});
