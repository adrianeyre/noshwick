import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { findSiteProblems, measureSite, reportSite } from '../site-size.ts';

const LIMITS = { megabytes: 1200, files: 4, largestFile: 20 };

const files = (count: number, size: number) => new Map(Array.from({ length: count }, (_, index) => [`/${index}.glb`, size]));

test('every file of the site is measured', () => {
  const folder = mkdtempSync(join(tmpdir(), 'noshwick-site-'));
  mkdirSync(join(folder, 'assets'));
  writeFileSync(join(folder, 'index.html'), 'page');
  writeFileSync(join(folder, 'assets/cow-low-aaaaaaaa.glb'), 'moo');
  expect(measureSite(folder)).toEqual(new Map([['/index.html', 4], ['/assets/cow-low-aaaaaaaa.glb', 3]]));
  rmSync(folder, { recursive: true });
});

test('a site that is too large, has too many files or has one that is too large fails', () => {
  expect(findSiteProblems(files(4, 20e6), LIMITS)).toEqual([]);
  expect(findSiteProblems(files(5, 1), LIMITS)).toEqual(['The site has 5 files, and the limit is 4']);
  expect(findSiteProblems(files(1, 21e6), LIMITS)).toEqual(['/0.glb takes 21 MB, and the limit for one file is 20 MB']);
  expect(findSiteProblems(files(61, 20e6), { ...LIMITS, files: 100 })).toEqual(['The site takes 1,220 MB, and the limit is 1,200 MB']);
});

test('the report has the pack of each World, with an estimate for 100 Levels', () => {
  const sizes = new Map([['/assets/building-site-a_b-cdef.levels', 8000], ['/assets/city-aaaaaaaa.levels', 5000], ['/assets/examples-aaaaaaaa.levels', 900], ['/index.html', 100]]);
  const report = reportSite(sizes, new Map([['building-site', 5], ['city', 5]]), LIMITS);
  expect(report).toContain('| building-site | 5 | 8.0 kB | 160.0 kB |');
  expect(report).toContain('| All | 10 | 13.0 kB | 260.0 kB |');
  expect(report).not.toContain('examples');
});
