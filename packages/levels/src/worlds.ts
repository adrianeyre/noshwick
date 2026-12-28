import { type Detail, DETAILS, detailsFor, sceneryDetail } from '@noshwick/models';

/** The models that a working crane is made of. They come with its Mechanic, so no Level has to name them. */
export const CRANE_PARTS = ['crane tower', 'crane jib', 'crane trolley', 'crane hook'] as const;
/** The model of the ghosts that move furniture, which comes with their Mechanic too. */
export const GHOST = 'ghost';

/** As much of a Level file as says what it draws. */
export interface DrawnLevel {
  readonly objects: Readonly<Record<string, unknown>>;
  readonly layout: { readonly scenery?: readonly { readonly kind: string }[] | undefined };
  readonly mechanics?: readonly { readonly type: string; readonly people?: readonly string[] }[] | undefined;
}

/** The kinds that some Levels draw, with their people, ghosts and working cranes among the objects. Scenery is never close, so what is only scenery needs less detail. */
export interface DrawnKinds {
  readonly objects: readonly string[];
  readonly scenery: readonly string[];
}

/** The kinds that a Mechanic draws besides the Level's objects. */
function drawnBy({ type, people = [] }: { readonly type: string; readonly people?: readonly string[] }): readonly string[] {
  if (type === 'crane') return CRANE_PARTS;
  return type === 'haunt' ? [GHOST] : people;
}

export function findDrawnKinds(levels: readonly DrawnLevel[]): DrawnKinds {
  const objects = new Set(
    levels.flatMap(({ objects: placed, mechanics = [] }) => [...Object.keys(placed), ...mechanics.flatMap(drawnBy)]),
  );
  const scenery = new Set(levels.flatMap(({ layout }) => (layout.scenery ?? []).map(({ kind }) => kind)));
  return { objects: [...objects].toSorted(), scenery: [...scenery].filter((kind) => !objects.has(kind)).toSorted() };
}

function withDetails(kinds: readonly string[], best: Detail) {
  return kinds.flatMap((kind) => detailsFor(best).map((detail) => ({ kind, detail })));
}

/** Every model file that a quality level needs. */
export function listModelFiles({ objects, scenery }: DrawnKinds, quality: Detail): readonly { readonly kind: string; readonly detail: Detail }[] {
  return [...withDetails(objects, quality), ...withDetails(scenery, sceneryDetail(quality))];
}

/** The folder of a kind's model. */
export function modelFolder(kind: string): string {
  return kind.replaceAll(' ', '-');
}

/** Bytes that a player downloads for all of a World at each quality level. */
export type WorldSize = Readonly<Record<Detail, number>>;

/** What each Level draws. Every kind is written once, because a thousand Levels share a few hundred of them. */
export interface LevelIndex {
  readonly kinds: readonly string[];
  /** By the name of the Level, such as "city/1". The numbers are places in `kinds`. */
  readonly levels: Readonly<Record<string, readonly [objects: readonly number[], scenery: readonly number[]]>>;
}

export function indexLevels(levels: ReadonlyMap<string, DrawnLevel>): LevelIndex {
  const drawn = [...levels].map(([name, level]) => [name, findDrawnKinds([level])] as const);
  const kinds = [...new Set(drawn.flatMap(([, { objects, scenery }]) => [...objects, ...scenery]))].toSorted();
  const places = new Map(kinds.map((kind, place) => [kind, place]));
  const find = (names: readonly string[]) => names.map((kind) => places.get(kind)!);
  return { kinds, levels: Object.fromEntries(drawn.map(([name, { objects, scenery }]) => [name, [find(objects), find(scenery)]])) };
}

/** What one Level draws. A Level that isn't in the index draws nothing. */
export function readIndex({ kinds, levels }: LevelIndex, name: string): DrawnKinds {
  const [objects = [], scenery = []] = levels[name] ?? [];
  return { objects: objects.map((place) => kinds[place]!), scenery: scenery.map((place) => kinds[place]!) };
}

/** What a Level is called, such as "city/1", from the path of its file. */
export function nameLevel(path: string): string {
  return path.split('/').slice(-2).join('/').replace(/\.json$/, '');
}

/** The assets of one version of the repository, by path. */
export interface Assets {
  readonly bytes: ReadonlyMap<string, number>;
  /** Bytes of the file that holds all of a World's Levels on the site, by the name of the World's folder. */
  readonly packs: ReadonlyMap<string, number>;
  /** The contents of every Level file, including the examples. */
  readonly levels: ReadonlyMap<string, DrawnLevel>;
}

const WORLDS_FOLDER = 'packages/levels/worlds/';
export const ASSET_FOLDERS = ['packages/levels/worlds', 'packages/levels/examples', 'packages/models/built', 'packages/models/avatar/built'] as const;

/** Measures every World, by the name of its folder. A kind without a model takes nothing, because it is a simple shape. */
export function measureWorlds({ bytes, packs, levels }: Assets): ReadonlyMap<string, WorldSize> {
  const worlds = Map.groupBy([...levels.keys()].filter((path) => path.startsWith(WORLDS_FOLDER)), (path) => path.split('/').at(-2)!);
  return new Map(
    [...worlds].map(([world, paths]) => {
      const kinds = findDrawnKinds(paths.map((path) => levels.get(path)!));
      const own = packs.get(world) ?? 0;
      const measure = (quality: Detail) =>
        listModelFiles(kinds, quality).reduce((sum, { kind, detail }) => sum + (bytes.get(`packages/models/built/${modelFolder(kind)}/${detail}.glb`) ?? 0), own);
      return [world, { high: measure('high'), medium: measure('medium'), low: measure('low') }];
    }),
  );
}

/** Compares Worlds with the most megabytes that one may take at each quality level. */
export function findWorldProblems(worlds: ReadonlyMap<string, WorldSize>, limits: Readonly<Record<Detail, number>>): string[] {
  return [...worlds].flatMap(([world, size]) =>
    DETAILS.filter((quality) => size[quality] > limits[quality] * 1e6).map(
      (quality) => `The World ${world} is ${megabytes(size[quality])} at ${quality} quality, and the limit is ${limits[quality]} MB`,
    ),
  );
}

/** Bytes of every file that the site makes from the assets. */
export function totalBytes({ bytes, packs }: Assets): number {
  const models = [...bytes].filter(([path]) => path.endsWith('.glb')).map(([, size]) => size);
  return [...models, ...packs.values()].reduce((sum, size) => sum + size, 0);
}

function megabytes(bytes: number): string {
  return `${(bytes / 1e6).toFixed(1)} MB`;
}

function describeChange(now: number | undefined, before: number | undefined): string {
  if (now === undefined) return 'removed';
  if (before === undefined) return `${megabytes(now)} (new)`;
  const change = now - before;
  if (change === 0) return `${megabytes(now)} (no change)`;
  // Anything under 0.05 MB would round to nothing and look like no change.
  const size = Math.abs(change) < 50_000 ? `${(Math.abs(change) / 1000).toFixed(1)} kB` : megabytes(Math.abs(change));
  return `${megabytes(now)} (${change > 0 ? '+' : '−'}${size})`;
}

function row(cells: readonly string[]): string {
  return `| ${cells.join(' | ')} |`;
}

/** A Markdown report of every World's download and how it has changed. Without an earlier version it shows only sizes. */
export function reportSizes(now: Assets, before: Assets | undefined, limits: Readonly<Record<Detail, number>>): string {
  const worlds = measureWorlds(now);
  const earlier = before && measureWorlds(before);
  const names = [...new Set([...worlds.keys(), ...(earlier?.keys() ?? [])])].toSorted();
  const show = (size: number | undefined, last: number | undefined) => (before ? describeChange(size, last) : megabytes(size!));
  return [
    '## Asset sizes',
    '',
    before ? 'What a player downloads for all of each World, and how it has changed.' : 'What a player downloads for all of each World. There is no earlier version to compare with.',
    '',
    row(['World', 'High quality', 'Medium', 'Low']),
    row(['---', '---', '---', '---']),
    ...names.map((name) => row([name, ...DETAILS.map((quality) => show(worlds.get(name)?.[quality], earlier?.get(name)?.[quality]))])),
    row(['Limit', ...DETAILS.map((quality) => `${limits[quality]} MB`)]),
    '',
    `All assets, which the site holds but nobody downloads at once: ${show(totalBytes(now), before && totalBytes(before))}.`,
  ].join('\n');
}
