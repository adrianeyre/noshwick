import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import manifest from '../package.json' with { type: 'json' };
import { readChangelog, readLine } from '../src/information/changelog.ts';
import { STORED } from '../src/information/policies.ts';

const at = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));

describe('the changelog', () => {
  test('is read as semantic-release writes it, with the newest release first', () => {
    const releases = readChangelog(
      [
        '# Changelog',
        '',
        '## [1.1.0](https://github.com/a/b/compare/v1.0.0...v1.1.0) (2027-01-02)',
        '### Features',
        '* **map:** show `Stars` ([abc1234](https://github.com/a/b/commit/abc1234))',
        '',
        '# 1.0.0 (2027-01-01)',
        '### Bug fixes',
        '- one',
        '* two',
      ].join('\n'),
    );

    expect(releases).toHaveLength(2);
    expect(releases[0]!.title).toEqual([{ words: '1.1.0', href: 'https://github.com/a/b/compare/v1.0.0...v1.1.0' }, { words: ' (2027-01-02)' }]);
    expect(releases[0]!.groups[0]!.changes[0]).toEqual([
      { words: 'map:', style: 'strong' },
      { words: ' show ' },
      { words: 'Stars', style: 'code' },
      { words: ' (' },
      { words: 'abc1234', href: 'https://github.com/a/b/commit/abc1234' },
      { words: ')' },
    ]);
    expect(releases[1]!.groups).toEqual([{ title: 'Bug fixes', changes: [[{ words: 'one' }], [{ words: 'two' }]] }]);
  });

  test('keeps the whole of a change that goes on over several lines', () => {
    // As semantic-release writes the "BREAKING CHANGE:" of a commit that has more than one line.
    const [release] = readChangelog(
      ['## 1.0.0 (2027-01-01)', '', '### ⚠ BREAKING CHANGES', '', '* Saves start again,', '  because **Levels** changed.', '', '  Export yours first:', '  - open Settings', '    - press Export', '', '### Features', '', '* new saves'].join('\n'),
    );

    expect(release!.groups.map(({ changes }) => changes.map((change) => change.map(({ words }) => words).join('')))).toEqual([
      ['Saves start again, because Levels changed. Export yours first:', 'open Settings', 'press Export'],
      ['new saves'],
    ]);
  });

  test('links only to safe addresses, and shows anything else as it is', () => {
    expect(readLine('[here](javascript:alert) <b>x</b>')).toEqual([{ words: '[here](javascript:alert) <b>x</b>' }]);
  });

  test('starts with the version of the app', () => {
    const [newest] = readChangelog(readFileSync(at('../../CHANGELOG.md'), 'utf8'));
    expect(newest!.title.map(({ words }) => words).join('')).toMatch(new RegExp(`^${manifest.version.replaceAll('.', '\\.')} \\(`));
    expect(newest!.groups[0]!.changes).not.toEqual([]);
  });
});

// One is a channel between tabs, and the others are names of files that the player saves.
const isStored = (name: string) => !/^noshwick-(progress|unreadable|level-)/.test(name);

test('the cookie policy lists everything that the code stores on the device', () => {
  const code = ['src', 'service-worker']
    .flatMap((folder) => readdirSync(at(folder), { encoding: 'utf8', recursive: true }).map((name) => join(at(folder), name)))
    .filter((path) => /\.tsx?$/.test(path) && !path.endsWith('policies.ts'))
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  const names = [...code.matchAll(/['"`](noshwick[.-][\w.-]+)/g)].map(([, name]) => name!).filter(isStored);

  expect(names.length).toBeGreaterThan(5);
  const listed = STORED.map(({ name }) => name.replace('…', '')).filter((name) => name !== 'noshwick');
  expect([...new Set(names)].toSorted()).toEqual(listed.toSorted());
  expect(code).toMatch(/indexedDB\.open\(/);
});
