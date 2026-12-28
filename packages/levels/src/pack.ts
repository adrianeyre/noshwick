import { gzipSync } from 'node:zlib';

/** A World's Levels as the site holds them: one compressed file, which every browser can unpack by itself. */
export function packLevels(levels: Readonly<Record<string, unknown>>): Buffer<ArrayBuffer> {
  return gzipSync(JSON.stringify(levels), { level: 9 });
}

/** Packs Level files, given by their paths, by the name of their folder. The examples share one pack. */
export function packWorlds(levels: ReadonlyMap<string, unknown>): ReadonlyMap<string, Buffer<ArrayBuffer>> {
  const folders = Map.groupBy(levels, ([path]) => path.split('/').at(-2)!);
  return new Map([...folders].map(([folder, own]) => [folder, packLevels(Object.fromEntries(own.map(([path, level]) => [path.split('/').at(-1)!.replace(/\.json$/, ''), level])))]));
}
