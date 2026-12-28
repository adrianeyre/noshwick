import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { DETAILS } from '@noshwick/models';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import limits from '../limits.json' with { type: 'json' };
import { readAssets, readAssetsAt } from '../src/assets.ts';
import { ASSET_FOLDERS, type Assets, findDrawnKinds, findWorldProblems, listModelFiles, measureWorlds, indexLevels, readIndex, reportSizes } from '../src/worlds.ts';

const level = (objects: readonly string[], scenery: readonly string[] = []) => ({
  objects: Object.fromEntries(objects.map((kind) => [kind, {}])),
  layout: { scenery: scenery.map((kind) => ({ kind })) },
});

const model = (name: string, [high, medium, low]: readonly [number, number, number]): [string, number][] => [
  [`packages/models/built/${name}/high.glb`, high],
  [`packages/models/built/${name}/medium.glb`, medium],
  [`packages/models/built/${name}/low.glb`, low],
];

/** Farmyard has a hay bale, and a barn that is only scenery. */
function farm(haySize = 4_000_000): Assets {
  const path = 'packages/levels/worlds/farmyard/1.json';
  return {
    bytes: new Map([[path, 1000], ...model('hay-bale', [haySize, 1_000_000, 100_000]), ...model('barn', [9_000_000, 2_000_000, 200_000])]),
    packs: new Map([['farmyard', 1000]]),
    levels: new Map([[path, level(['hay bale'], ['barn'])]]),
  };
}

const LIMITS = { high: 8, medium: 2, low: 1 };

describe('what a World downloads', () => {
  test('is every kind that any of its Levels draws, once', () => {
    expect(findDrawnKinds([level(['cow', 'barn'], ['silo']), level(['cow'], ['barn'])])).toEqual({ objects: ['barn', 'cow'], scenery: ['silo'] });
  });

  test('a working crane brings its own parts, which no Level names', () => {
    const { objects } = findDrawnKinds([{ ...level(['cow'], []), mechanics: [{ type: 'crane' }] }]);
    expect(objects).toEqual(['cow', 'crane hook', 'crane jib', 'crane tower', 'crane trolley']);
  });

  test('includes the lower levels of detail, and never the best one for scenery', () => {
    const files = DETAILS.map((quality) => listModelFiles({ objects: ['cow'], scenery: ['silo'] }, quality).map(({ kind, detail }) => `${kind} ${detail}`));
    expect(files).toEqual([
      ['cow high', 'cow medium', 'cow low', 'silo medium', 'silo low'],
      ['cow medium', 'cow low', 'silo low'],
      ['cow low', 'silo low'],
    ]);
  });

  test('is measured with the file that holds its Levels', () => {
    expect(measureWorlds(farm()).get('farmyard')).toEqual({ high: 7_301_000, medium: 1_301_000, low: 301_000 });
  });
});

describe('the size limit of a World', () => {
  test('passes at the limit and fails above it', () => {
    expect(findWorldProblems(new Map([['farmyard', { high: 8e6, medium: 2e6, low: 1e6 }]]), LIMITS)).toEqual([]);
    expect(findWorldProblems(measureWorlds(farm(5_000_000)), LIMITS)).toEqual(['The World farmyard is 8.3 MB at high quality, and the limit is 8 MB']);
  });

  test('is kept by every World', () => {
    const worlds = measureWorlds(readAssets());
    expect([...worlds.keys()]).toContain('city');
    expect(findWorldProblems(worlds, limits.world)).toEqual([]);
  });
});

describe('the report', () => {
  test('shows how each World has changed, and the total', () => {
    const report = reportSizes(farm(5_000_000), farm(), LIMITS);
    expect(report).toContain('| farmyard | 8.3 MB (+1.0 MB) | 1.3 MB (no change) | 0.3 MB (no change) |');
    expect(report).toContain('17.3 MB (+1.0 MB)');
    expect(reportSizes(farm(3_999_000), farm(), LIMITS)).toContain('7.3 MB (−1.0 kB)');
  });

  test('shows new and removed Worlds', () => {
    const nothing: Assets = { bytes: new Map(), packs: new Map(), levels: new Map() };
    expect(reportSizes(farm(), nothing, LIMITS)).toContain('| farmyard | 7.3 MB (new) |');
    expect(reportSizes(nothing, farm(), LIMITS)).toContain('| farmyard | removed | removed | removed |');
  });

  test('shows only sizes without anything to compare with', () => {
    expect(reportSizes(farm(), undefined, LIMITS)).toContain('| farmyard | 7.3 MB | 1.3 MB | 0.3 MB |');
  });
});

test('the index of Levels says what each of them draws', () => {
  const index = indexLevels(new Map([['farmyard/1', level(['cow', 'barn'], ['silo'])], ['farmyard/2', level(['cow'], ['barn'])]]));
  expect(index.kinds).toEqual(['barn', 'cow', 'silo']);
  expect(readIndex(index, 'farmyard/1')).toEqual({ objects: ['barn', 'cow'], scenery: ['silo'] });
  expect(readIndex(index, 'farmyard/2')).toEqual({ objects: ['cow'], scenery: ['barn'] });
  expect(readIndex(index, 'farmyard/3')).toEqual({ objects: [], scenery: [] });
});

describe('reading assets', () => {
  let root: string;
  const git = (...values: string[]) => execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...values], { cwd: root, encoding: 'utf8' });
  const save = (path: string, contents: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), contents);
  };

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'noshwick-assets-'));
    for (const folder of ASSET_FOLDERS) mkdirSync(join(root, folder), { recursive: true });
  });
  afterEach(() => rmSync(root, { recursive: true }));

  test('finds an earlier commit as it was, whatever is on the disk now', () => {
    save('packages/levels/worlds/farmyard/1.json', JSON.stringify(level(['cow'])));
    save('packages/models/built/cow/low.glb', 'moo');
    save('packages/models/avatar/built/body/low.glb', 'body');
    git('init', '--quiet');
    git('add', '.');
    git('commit', '--quiet', '--message', 'Add a cow');
    const committed = readAssets(root);
    save('packages/models/built/cow/low.glb', 'moo moo');

    expect(readAssetsAt('HEAD', root)).toEqual(committed);
    expect(committed.bytes.get('packages/models/avatar/built/body/low.glb')).toBe(4);
    expect(readAssets(root).bytes.get('packages/models/built/cow/low.glb')).toBe(7);
    expect(() => readAssetsAt('0000000', root)).toThrow();
  });
});
