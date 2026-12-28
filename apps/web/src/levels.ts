import { type Challenge, varyLevel } from '@noshwick/levels/daily';
import { sortByMap } from '@noshwick/levels/map';
import { type DrawnKinds, nameLevel } from '@noshwick/levels/worlds';
import type { LevelFile } from '@noshwick/simulation';
import { packs, paths } from 'virtual:worlds';
import { storage } from './worlds/storage.ts';

export interface LevelEntry {
  /** Used in the page's address, such as "farmyard/1". */
  readonly id: string;
  /** The folder of its World, or "examples". */
  readonly group: string;
  /** Its number in the World, or the name of an example. */
  readonly name: string;
  /** The address of the file that holds it, with the other Levels of its World. */
  readonly pack: string;
  /** What a Level that isn't in any pack draws, which is one that the player has made. Its file is on the device already. */
  readonly kinds?: DrawnKinds;
}

/** Turns the paths of Level files into entries, in the order of the Map: by World and number, and then the examples. */
export function listLevels(files: readonly string[], find: (group: string) => string = (group) => packs[group]?.url ?? ''): readonly LevelEntry[] {
  return sortByMap(files).map((path) => {
    const id = nameLevel(path);
    const [group = '', name = ''] = id.split('/');
    return { id, group, name, pack: find(group) };
  });
}

export const LEVELS = listLevels(paths);

/** Finds one Level in the file that holds all of its World's. */
export async function unpackLevel(pack: ArrayBuffer, name: string): Promise<object> {
  const contents = new Response(pack).body!.pipeThrough(new DecompressionStream('gzip'));
  const levels = (await new Response(contents).json()) as Readonly<Record<string, object>>;
  const level = levels[name];
  if (!level) throw new Error(`There is no Level "${name}" in this pack`);
  return level;
}

/** Reads and checks a Level, with the changes that a Daily Challenge makes to it. The simulation comes with it, so that the Map opens without it. */
export async function openLevel({ pack, name }: LevelEntry, challenge?: Challenge): Promise<LevelFile> {
  const [{ parseLevel }, contents] = await Promise.all([import('@noshwick/simulation'), storage.read(pack)]);
  const level = await unpackLevel(contents, name);
  return parseLevel(challenge ? varyLevel(level, challenge) : level);
}
