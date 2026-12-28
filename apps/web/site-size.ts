import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** What the site may hold. Megabytes are for all of it and for its largest file. */
export interface SiteLimits {
  readonly megabytes: number;
  readonly files: number;
  readonly largestFile: number;
}

/** Levels in each World once every Course is made. */
const EVERY_LEVEL = 100;
const PACK = /^\/assets\/(.+)-[\w-]{8}\.levels$/;

/** Bytes of every file of the built site, by its address. */
export type SiteSizes = ReadonlyMap<string, number>;

export function measureSite(folder: string): SiteSizes {
  const files = readdirSync(folder, { encoding: 'utf8', recursive: true, withFileTypes: true }).filter((file) => file.isFile());
  return new Map(files.map(({ parentPath, name }) => join(parentPath, name)).map((path) => [path.slice(join(folder).length).replaceAll('\\', '/'), statSync(path).size]));
}

const megabytes = (bytes: number) => `${(bytes / 1e6).toLocaleString('en-GB', { maximumFractionDigits: 1 })} MB`;
const kilobytes = (bytes: number) => `${(bytes / 1000).toFixed(1)} kB`;
const totalOf = (sizes: SiteSizes) => [...sizes.values()].reduce((sum, size) => sum + size, 0);

/** Whatever would stop the site from being hosted, or soon might. */
export function findSiteProblems(sizes: SiteSizes, limits: SiteLimits): string[] {
  const total = totalOf(sizes);
  return [
    ...(total > limits.megabytes * 1e6 ? [`The site takes ${megabytes(total)}, and the limit is ${megabytes(limits.megabytes * 1e6)}`] : []),
    ...(sizes.size > limits.files ? [`The site has ${sizes.size} files, and the limit is ${limits.files}`] : []),
    ...[...sizes].filter(([, size]) => size > limits.largestFile * 1e6).map(([url, size]) => `${url} takes ${megabytes(size)}, and the limit for one file is ${limits.largestFile} MB`),
  ];
}

const row = (cells: readonly string[]) => `| ${cells.join(' | ')} |`;

/** A Markdown report of the whole site, and of the pack of each World. `counts` says how many Levels a World has now. */
export function reportSite(sizes: SiteSizes, counts: ReadonlyMap<string, number>, limits: SiteLimits): string {
  const packs = [...sizes].flatMap(([url, size]) => {
    const world = PACK.exec(url)?.[1];
    const count = world === undefined ? undefined : counts.get(world);
    return world !== undefined && count ? [{ world, count, size, estimate: (size / count) * EVERY_LEVEL }] : [];
  });
  const add = (pick: (pack: (typeof packs)[number]) => number) => packs.reduce((sum, pack) => sum + pick(pack), 0);
  const [largest = ['-', 0] as const] = [...sizes].toSorted(([, a], [, b]) => b - a);
  return [
    '## The whole site',
    '',
    row(['', 'Now', 'Limit']),
    row(['---', '---', '---']),
    row(['All files', megabytes(totalOf(sizes)), megabytes(limits.megabytes * 1e6)]),
    row(['Number of files', String(sizes.size), String(limits.files)]),
    row([`Largest file, \`${largest[0]}\``, megabytes(largest[1]), `${limits.largestFile} MB`]),
    '',
    '### Levels',
    '',
    `Each World's Levels are in one compressed file. The estimate is for ${EVERY_LEVEL} Levels that are as large as the ones it has now.`,
    '',
    row(['World', 'Levels', 'Pack', `With ${EVERY_LEVEL} Levels`]),
    row(['---', '---', '---', '---']),
    ...packs.toSorted((a, b) => a.world.localeCompare(b.world)).map(({ world, count, size, estimate }) => row([world, String(count), kilobytes(size), kilobytes(estimate)])),
    row(['All', String(add(({ count }) => count)), kilobytes(add(({ size }) => size)), kilobytes(add(({ estimate }) => estimate))]),
    '',
  ].join('\n');
}
