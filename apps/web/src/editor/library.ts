import type { ModelShapes } from '@noshwick/levels';
import type { LevelDraft } from '@noshwick/simulation';
import { isAchievement } from '../achievements/models.ts';
import type { Definition } from '../drafts/draft.ts';
import { models } from '../models/catalogue.ts';

const FILES = import.meta.glob<string>('../../../../packages/levels/{worlds,examples}/**/*.json', { eager: true, query: '?raw', import: 'default' });

/** The contents of every Level file in the repository, by its name in the list of Levels, such as "farmyard/1". */
export const LEVEL_FILES: ReadonlyMap<string, string> = new Map(
  Object.entries(FILES)
    .map(([path, contents]) => [path.split('/').slice(-2).join('/').replace(/\.json$/, ''), contents] as const)
    .toSorted(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })),
);

/** Every model that can stand in a Level, which an achievement can't. */
const PLACEABLE = [...models].filter(([kind]) => !isAchievement(kind));

export const MODEL_SHAPES: ModelShapes = new Map(PLACEABLE.map(([kind, { record }]) => [kind, record.collision]));

export type Kinds = ReadonlyMap<string, Definition>;

/** Collects the kinds of object that each World uses, from its Levels and the examples. */
export function collectWorlds(levels: Iterable<Pick<LevelDraft, 'world' | 'objects'>>): ReadonlyMap<string, Kinds> {
  const worlds = new Map<string, Map<string, Definition>>();
  for (const { world, objects } of levels) {
    const kinds = worlds.get(world) ?? new Map<string, Definition>();
    for (const [kind, definition] of Object.entries(objects)) if (!kinds.has(kind)) kinds.set(kind, definition);
    worlds.set(world, kinds);
  }
  return new Map([...worlds].map(([world, kinds]) => [world, new Map([...kinds].toSorted(([a], [b]) => a.localeCompare(b)))]));
}

export const WORLDS = collectWorlds([...LEVEL_FILES.values()].map((contents) => JSON.parse(contents) as LevelDraft));

/** Every model that can be chosen. One that no Level uses yet starts as wood, which can then be changed in the Level. */
export const ALL_MODELS: Kinds = new Map(
  PLACEABLE
    .toSorted(([a], [b]) => a.localeCompare(b))
    .map(([kind, { record }]) => {
      const { shape, size } = record.collision;
      const used = [...WORLDS.values()].map((kinds) => kinds.get(kind)).find((definition) => definition !== undefined);
      return [kind, { shape, size: [...size], material: used?.material ?? 'wood' }];
    }),
);
