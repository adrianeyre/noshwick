import { readdirSync, readFileSync } from 'node:fs';
import type { LevelDraft } from '@noshwick/simulation';
import { readModelShapes } from '../files.ts';
import { WORLDS } from '../map.ts';
import type { Catalogue, LinkOrder, PlayerKind } from './kinds.ts';

const LEVELS = new URL('../../worlds/', import.meta.url);

function mostCommon<Value>(values: readonly Value[]): Value {
  const counts = new Map<Value, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].toSorted(([, a], [, b]) => b - a)[0]![0];
}

function readWorld(world: string): readonly { readonly number: number; readonly level: LevelDraft }[] {
  const folder = new URL(`${world.replaceAll(' ', '-')}/`, LEVELS);
  let files: string[];
  try {
    files = readdirSync(folder).filter((file) => file.endsWith('.json'));
  } catch {
    // Most Worlds on the Map aren't built yet.
    return [];
  }
  return files
    .map((file) => ({ number: Number.parseInt(file, 10), level: JSON.parse(readFileSync(new URL(file, folder), 'utf8')) as LevelDraft }))
    .toSorted((a, b) => a.number - b.number);
}

/**
 * Lists what players can build with: whatever the Levels of each World use, except what only its Finales have, such as
 * its Landmark. A kind that was ever offered stays, because somebody may have used it, and its shape and size always
 * come from its model. One whose model is gone needs an entry in `replaced`, which only a person can choose.
 */
export function collectKinds(earlier: Catalogue): Catalogue {
  const shapes = readModelShapes();
  const levels = WORLDS.flatMap((world) => {
    const found = readWorld(world);
    return found.length > 0 ? [{ world, found }] : [];
  });
  const worlds = Object.fromEntries(
    levels.map(({ world, found }) => {
      const usual = found.filter(({ number }) => number % 10 !== 0).flatMap(({ level }) => Object.keys(level.objects));
      const kinds = [...new Set([...(earlier.worlds[world]?.kinds ?? []), ...usual])].filter((kind) => !Object.hasOwn(earlier.replaced, kind) && shapes.has(kind)).toSorted();
      return [world, { surface: mostCommon(found.map(({ level }) => level.layout.ground?.surface ?? 'meadow')), kinds }];
    }),
  );
  const materials = Map.groupBy(
    levels.flatMap(({ found }) => found.flatMap(({ level }) => Object.entries(level.objects))),
    ([kind]) => kind,
  );
  const names = [...new Set([...Object.keys(earlier.kinds), ...Object.values(worlds).flatMap(({ kinds }) => kinds)])].filter((kind) => !Object.hasOwn(earlier.replaced, kind));
  const kinds = Object.fromEntries(
    names.toSorted().map((kind): [string, PlayerKind] => {
      const model = shapes.get(kind);
      if (!model) throw new Error(`"${kind}" has no model any more. Players may have used it, so say in "replaced" of player-kinds.json which kind takes its place`);
      const used = materials.get(kind);
      const material = used ? mostCommon(used.map(([, definition]) => definition.material)) : earlier.kinds[kind]!.material;
      return [kind, { shape: model.shape as PlayerKind['shape'], size: model.size as unknown as PlayerKind['size'], material }];
    }),
  );
  return { worlds, kinds, replaced: earlier.replaced };
}

function list(entries: Readonly<Record<string, unknown>>): string {
  const lines = Object.entries(entries).map(([key, value]) => `    ${JSON.stringify(key)}: ${JSON.stringify(value)}`);
  return lines.length === 0 ? '{}' : `{\n${lines.join(',\n')}\n  }`;
}

/** Writes the catalogue with a line for each World and kind, so that a change is easy to review. */
export function formatCatalogue({ worlds, kinds, replaced }: Catalogue): string {
  return `{\n  "worlds": ${list(worlds)},\n  "kinds": ${list(kinds)},\n  "replaced": ${list(replaced)}\n}\n`;
}

const addNew = (names: readonly string[], now: Readonly<Record<string, unknown>>) => [...new Set([...names, ...Object.keys(now)])];

/** Gives whatever is new in the catalogue a place in links, after everything that has one already. */
export function extendOrder(earlier: LinkOrder, { worlds, kinds }: Pick<Catalogue, 'worlds' | 'kinds'>): LinkOrder {
  return { worlds: addNew(earlier.worlds, worlds), kinds: addNew(earlier.kinds, kinds) };
}
