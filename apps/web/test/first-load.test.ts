import { randomBytes } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import limits from '../first-load.json' with { type: 'json' };
import { findProblem, isFirstLoad, measureFirstLoad, reportFirstLoad, totalOf } from '../first-load.ts';

let folder: string;
const save = (path: string, contents: string | Buffer) => {
  mkdirSync(dirname(join(folder, path)), { recursive: true });
  writeFileSync(join(folder, path), contents);
};

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'noshwick-first-load-'));
  save('index.html', '<title>Noshwick</title>');
  save('assets/index-CIRC-aF1.js', 'x'.repeat(100_000));
  save('assets/figtree-D_ZTVpCC.woff2', randomBytes(20_000));
  save('assets/cow-high-abcdefgh.glb', randomBytes(6_000_000));
  save('assets/city-abcdefgh.levels', 'x');
});
afterEach(() => rmSync(folder, { recursive: true }));

test('leaves out Worlds and the Avatar, and measures what the network carries', () => {
  const sizes = measureFirstLoad(folder);
  expect([...sizes.keys()].toSorted()).toEqual(['figtree.woff2', 'index.html', 'index.js']);
  expect(sizes.get('index.js')).toBeLessThan(1000);
  expect(sizes.get('figtree.woff2')).toBe(20_000);
  for (const url of ['/robots.txt', '/sitemap.xml', '/social-card.jpg', '/screenshots/wide.webp', '/apple-touch-icon-120.png']) expect(isFirstLoad(url)).toBe(false);
  expect(isFirstLoad('/apple-touch-icon.png')).toBe(true);
  expect(isFirstLoad('/assets/basis_transcoder-VXdx5NbI.wasm')).toBe(true);
});

test('a large file in the first load fails', () => {
  expect(findProblem(measureFirstLoad(folder), limits.megabytes)).toBeUndefined();
  save('assets/film-abcdefgh.webm', randomBytes(5_000_000));
  expect(findProblem(measureFirstLoad(folder), limits.megabytes)).toBe('The first load is 5.02 MB compressed, and the limit is 5 MB');
});

test('the report shows the largest files and what changed, whatever their addresses are', () => {
  const before = measureFirstLoad(folder);
  rmSync(join(folder, 'assets/figtree-D_ZTVpCC.woff2'));
  save('assets/figtree-otherone.woff2', randomBytes(25_000));
  save('assets/new-abcdefgh.png', randomBytes(1000));
  rmSync(join(folder, 'assets/index-CIRC-aF1.js'));
  const now = measureFirstLoad(folder);

  const [, largest, changed] = reportFirstLoad(now, before, 5).split('###');
  expect(largest).toMatch(/`figtree\.woff2` \| 25\.0 kB \| \+5\.0 kB \|\n\| `new\.png` \| 1\.0 kB \| new \|/);
  expect(changed).toContain('| `index.js` | - | removed |');
  expect(changed).not.toContain('index.html');
  expect(reportFirstLoad(now, now, 5)).toContain('Nothing.');
  expect(reportFirstLoad(now, undefined, 5)).toContain('There is no earlier build');
  expect(totalOf(now)).toBeGreaterThan(26_000);
});
