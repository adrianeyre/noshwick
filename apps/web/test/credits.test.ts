import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import credits from 'virtual:credits';
import { describe, expect, test } from 'vitest';
import { findUncredited, readSounds, toSource } from '../credits-plugin.ts';
import kept from '../credits.json' with { type: 'json' };
import { SOUND_NAMES } from '../src/sound/samples.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const folders = (relative: string) => readdirSync(path(relative), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => name);
const creditedIn = (folder: string) => credits.models.filter((credit) => credit.folder === folder).map(({ name }) => name).toSorted();

describe('the credits', () => {
  test('have every model and every part of the Avatar that the game can download', () => {
    expect(creditedIn('models')).toEqual(folders('../../../packages/models/built').toSorted());
    expect(creditedIn('avatar/parts')).toEqual(folders('../../../packages/models/avatar/built').toSorted());
  });

  test('say where work by others inside a model came from', () => {
    const body = credits.models.find(({ name, folder }) => name === 'body' && folder === 'avatar/parts');

    expect(body?.includes).toEqual([expect.objectContaining({ author: 'The MakeHuman team', licence: 'CC0-1.0', source: 'https://github.com/makehumancommunity/makehuman' })]);
  });

  test('have every sound, and no other', () => {
    expect(credits.sounds.map(({ name }) => name).toSorted()).toEqual(SOUND_NAMES.toSorted());
  });

  test('have the libraries that the game is built on, with the words of their licences', () => {
    const names = credits.libraries.map(({ name }) => name);

    expect(names).toEqual(expect.arrayContaining(['react', 'react-dom', 'three', '@react-three/fiber', '@dimforge/rapier3d-compat', 'zod', 'meshoptimizer', 'Basis Universal transcoder']));
    for (const { name, source, licence, text } of credits.libraries) {
      expect(source, name).toMatch(/^https:\/\//);
      expect(licence, name).not.toBe('');
      expect(credits.texts[text], name).toMatch(/copyright/i);
    }
  });

  test('have every typeface that the styles bring with them', () => {
    const styles = readdirSync(path('../src'), { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.css'));
    const brought = styles.flatMap((file) => readFileSync(path(`../src/${file}`), 'utf8').match(/@font-face/g) ?? []);

    expect(styles).not.toEqual([]);
    expect(brought).toHaveLength(kept.typefaces.length);
  });
});

test('a library in the built game that has no credit is found', () => {
  const found = findUncredited(
    ['/a/node_modules/.pnpm/three@1/node_modules/three/build/three.module.js', '/a/node_modules/three/examples/jsm/libs/zstddec.module.js?x', '/a/node_modules/three/examples/jsm/libs/fflate.module.js', '/a/node_modules/@some/library/index.js', '/a/src/App.tsx'],
    credits,
  );

  expect(found).toEqual(['three/examples/jsm/libs/fflate.module.js', '@some/library']);
});

test('a sound from elsewhere must link to where it came from', () => {
  expect(readSounds('| `a` | Often | Made for Noshwick |\n| `b` | Rarely | [Somebody](https://example.org/b) |')).toEqual([
    { name: 'a', source: null },
    { name: 'b', source: 'https://example.org/b' },
  ]);
  expect(() => readSounds('| `c` | Never | Found somewhere |')).toThrow('docs/sounds.md: c');
});

test.each([
  ['git+https://github.com/a/b.git', 'https://github.com/a/b'],
  ['git://github.com/a/b.git', 'https://github.com/a/b'],
  ['a/b', 'https://github.com/a/b'],
])('the source %s is shown as a page', (repository, page) => {
  expect(toSource({ name: 'b', repository })).toBe(page);
});
