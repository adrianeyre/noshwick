import { readdirSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { readAssets } from '@noshwick/levels/assets';
import { packWorlds } from '@noshwick/levels/pack';
import { nameLevel } from '@noshwick/levels/worlds';
import { expect, test, vi } from 'vitest';
import { listLevels, LEVELS, openLevel, unpackLevel } from '../src/levels.ts';
import { storage } from '../src/worlds/storage.ts';

test('Levels are listed in the order of the Map, with the examples last', () => {
  const files = ['examples/first-steps', 'worlds/bedroom/1', 'worlds/farmyard/10', 'worlds/farmyard/2', 'worlds/city/1'];
  const levels = listLevels(files.map((file) => `packages/levels/${file}.json`), (group) => `/${group}.levels`);

  expect(levels.map(({ id }) => id)).toEqual(['city/1', 'farmyard/2', 'farmyard/10', 'bedroom/1', 'examples/first-steps']);
  expect(levels[0]).toEqual({ id: 'city/1', group: 'city', name: '1', pack: '/city.levels' });
});

test('every Level file is found without being listed anywhere', () => {
  expect(LEVELS.map(({ id }) => id)).toContain('examples/first-steps');
});

const LEVEL_FILES = new URL('../../../packages/levels/', import.meta.url);
const packs = packWorlds(readAssets().levels);
const packOf = (group: string) => Uint8Array.from(packs.get(group)!).buffer;

test('every packed Level has the same contents as its file, in the same order', () => {
  const files = ['worlds', 'examples'].flatMap((folder) => readdirSync(new URL(folder, LEVEL_FILES), { encoding: 'utf8', recursive: true }).filter((file) => file.endsWith('.json')).map((file) => `${folder}/${file.replaceAll('\\', '/')}`));
  expect(files.map(nameLevel).toSorted()).toEqual(LEVELS.map(({ id }) => id).toSorted());
  // Each pack is unpacked once here, and the two Levels in the next test go through the app's own way of opening them.
  const unpacked = new Map([...packs].map(([group, pack]) => [group, JSON.parse(gunzipSync(pack).toString()) as Record<string, unknown>]));
  for (const file of files) {
    const [group, name] = nameLevel(file).split('/') as [string, string];
    const level = unpacked.get(group)![name];
    expect(JSON.stringify(level), file).toBe(JSON.stringify(JSON.parse(readFileSync(new URL(file, LEVEL_FILES), 'utf8'))));
  }
});

test('a Level opens from its pack, with the changes of a Daily Challenge', async () => {
  const read = vi.spyOn(storage, 'read').mockResolvedValue(packOf('city'));
  const city = LEVELS.find(({ id }) => id === 'city/5')!;
  expect(await openLevel(city)).toMatchObject({ world: 'city' });
  expect(await openLevel(city, { level: 'city/5', changes: { timeLimit: 33 } })).toMatchObject({ timeLimit: 33 });
  expect(read).toHaveBeenCalledWith(city.pack);
  await expect(unpackLevel(packOf('city'), '101')).rejects.toThrow('no Level "101"');
});
