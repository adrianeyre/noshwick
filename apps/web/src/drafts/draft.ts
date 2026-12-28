import { findHidden, finishMechanic, LEVEL_VERSION, type LevelDraft, type LevelFile, type MechanicSettings, type ObjectSpec } from '@noshwick/simulation';
import type { Conveyor } from '../play/belts.ts';
import { isValues, type Path, schemaAt } from './schema.ts';

/** The lists whose entries stand somewhere in a Level, so that they can be arranged by hand. */
export const ITEM_LISTS = ['placements', 'scenery', 'obstacles', 'powerUps'] as const;
export type ItemList = (typeof ITEM_LISTS)[number];

/** One thing that stands in a Level. Its other settings depend on its list. */
export interface Item {
  readonly x: number;
  readonly z: number;
  readonly turn?: number | 'random';
  readonly [setting: string]: unknown;
}

export interface ItemRef {
  readonly list: ItemList;
  readonly index: number;
}

export type Definition = LevelDraft['objects'][string];

/** A copied item, with the definition of its kind for pasting into another Level. */
export interface CopiedItem {
  readonly list: ItemList;
  readonly item: Item;
  readonly definition?: Definition;
}

const LIST_PATHS: Readonly<Record<ItemList, readonly string[]>> = {
  placements: ['layout', 'placements'],
  scenery: ['layout', 'scenery'],
  obstacles: ['obstacles'],
  powerUps: ['powerUps'],
};

/** Whether something in a list stands somewhere. A "heavy" obstacle, for example, is a rule about a kind. */
export function stands(item: unknown): item is Item {
  return isValues(item) && 'x' in item && 'z' in item;
}

export function pathOf({ list, index }: ItemRef): Path {
  return [...LIST_PATHS[list], index];
}

/** The item that a path leads into, if any. */
export function itemAt(path: Path): ItemRef | undefined {
  for (const list of ITEM_LISTS) {
    const start = LIST_PATHS[list];
    const index = path[start.length];
    if (typeof index === 'number' && start.every((part, place) => part === path[place])) return { list, index };
  }
  return undefined;
}

export const isSameItem = (a: ItemRef, b: ItemRef) => a.list === b.list && a.index === b.index;

export function readList(draft: LevelDraft, list: ItemList): readonly unknown[] {
  const lists = { placements: draft.layout.placements, scenery: draft.layout.scenery, obstacles: draft.obstacles, powerUps: draft.powerUps };
  return lists[list] ?? [];
}

export function readItem(draft: LevelDraft, { list, index }: ItemRef): Item | undefined {
  const item = readList(draft, list)[index];
  return stands(item) ? item : undefined;
}

/** Everything that stands in a Level, in the order of its lists. */
export function listItems(draft: LevelDraft): ItemRef[] {
  return ITEM_LISTS.flatMap((list) => readList(draft, list).flatMap((item, index) => (stands(item) ? [{ list, index }] : [])));
}

/** A copy with something else at a path. `undefined` takes a setting out, so that its default applies. */
export function setAt<Value>(value: Value, path: Path, next: unknown): Value {
  const [part, ...rest] = path;
  if (part === undefined) return next as Value;
  if (Array.isArray(value)) return value.with(Number(part), setAt(value[Number(part)], rest, next)) as Value;
  const values = (value ?? {}) as Record<string, unknown>;
  const inner = setAt(values[part], rest, next);
  if (inner !== undefined) return { ...values, [part]: inner } as Value;
  return Object.fromEntries(Object.entries(values).filter(([key]) => key !== part)) as Value;
}

const setList = (draft: LevelDraft, list: ItemList, items: readonly unknown[]) => setAt(draft, LIST_PATHS[list], items);

/** Changes each item in a selection in the same way. */
export function changeItems(draft: LevelDraft, selection: readonly ItemRef[], change: (item: Item, ref: ItemRef) => Item): LevelDraft {
  return ITEM_LISTS.reduce((changed, list) => {
    const indices = new Set(selection.filter((each) => each.list === list).map(({ index }) => index));
    if (indices.size === 0) return changed;
    const items = readList(changed, list).map((item, index) => (indices.has(index) && stands(item) ? change(item, { list, index }) : item));
    return setList(changed, list, items);
  }, draft);
}

/** The nearest point of a grid with lines some metres apart, or the same spot without a grid. */
export function snapTo(value: number, grid: number): number {
  return grid === 0 ? value : Math.round(value / grid) * grid;
}

/** Centimetres are precise enough, and keep files easy to read. */
const tidy = (value: number) => Math.round(value * 100) / 100 || 0;

/** Moves a selection so that its first item lands on the grid. The others keep their places around it. */
export function dragItems(draft: LevelDraft, selection: readonly ItemRef[], dx: number, dz: number, grid: number): LevelDraft {
  const first = selection[0] && readItem(draft, selection[0]);
  if (!first) return draft;
  return moveItems(draft, selection, snapTo(first.x + dx, grid) - first.x, snapTo(first.z + dz, grid) - first.z);
}

export function moveItems(draft: LevelDraft, selection: readonly ItemRef[], dx: number, dz: number): LevelDraft {
  return changeItems(draft, selection, (item) => ({ ...item, x: tidy(item.x + dx), z: tidy(item.z + dz) }));
}

/** Brings an angle to between -180 and 180 degrees. */
function wrapDegrees(degrees: number): number {
  const turned = tidy(((degrees % 360) + 540) % 360) - 180;
  return tidy(turned === -180 ? 180 : turned);
}

/** Turns items as one group about its middle. An item whose turn is random stays random. */
export function turnItems(draft: LevelDraft, selection: readonly ItemRef[], degrees: number): LevelDraft {
  const items = selection.flatMap((ref) => readItem(draft, ref) ?? []);
  if (items.length === 0) return draft;
  const middle = (axis: 'x' | 'z') => (Math.min(...items.map((item) => item[axis])) + Math.max(...items.map((item) => item[axis]))) / 2;
  const [middleX, middleZ] = [middle('x'), middle('z')];
  const angle = (degrees * Math.PI) / 180;
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  return changeItems(draft, selection, (item, ref) => {
    const dx = item.x - middleX;
    const dz = item.z - middleZ;
    const moved = items.length === 1 ? item : { ...item, x: tidy(middleX + dx * cos + dz * sin), z: tidy(middleZ + dz * cos - dx * sin) };
    const canTurn = schemaAt(pathOf(ref), draft)?.properties?.['turn'] !== undefined;
    return canTurn && item.turn !== 'random' ? { ...moved, turn: wrapDegrees((item.turn ?? 0) + degrees) } : moved;
  });
}

export function deleteItems(draft: LevelDraft, selection: readonly ItemRef[]): LevelDraft {
  return ITEM_LISTS.reduce((changed, list) => {
    const indices = new Set(selection.filter((each) => each.list === list).map(({ index }) => index));
    return indices.size === 0 ? changed : setList(changed, list, readList(changed, list).filter((_, index) => !indices.has(index)));
  }, draft);
}

export function copyItems(draft: LevelDraft, selection: readonly ItemRef[]): readonly CopiedItem[] {
  return selection.flatMap((ref) => {
    const item = readItem(draft, ref);
    if (!item) return [];
    const definition = ref.list === 'placements' ? draft.objects[String(item['kind'])] : undefined;
    return [{ list: ref.list, item, ...(definition && { definition }) }];
  });
}

/** Adds items some metres from where they were copied, and returns where they are in the Level's lists. */
export function addItems(draft: LevelDraft, copies: readonly CopiedItem[], dx = 0, dz = 0): { draft: LevelDraft; added: readonly ItemRef[] } {
  let changed = draft;
  const added = copies.map(({ list, item, definition }) => {
    const items = readList(changed, list);
    changed = setList(changed, list, [...items, { ...item, x: tidy(item.x + dx), z: tidy(item.z + dz) }]);
    const kind = String(item['kind']);
    if (definition && !Object.hasOwn(changed.objects, kind)) changed = setAt(changed, ['objects', kind], definition);
    return { list, index: items.length };
  });
  return { draft: changed, added };
}

/** Copies a selection to a place some metres away, and returns the copies. */
export function duplicateItems(draft: LevelDraft, selection: readonly ItemRef[], dx: number, dz: number): { draft: LevelDraft; added: readonly ItemRef[] } {
  return addItems(draft, copyItems(draft, selection), dx, dz);
}

const isSize = (size: unknown): size is [number, number, number] =>
  Array.isArray(size) && size.length === 3 && size.every((side) => typeof side === 'number' && side > 0);

/** The definition of a kind, unless it is missing or unfinished. */
export function readDefinition(draft: LevelDraft, kind: unknown): Definition | undefined {
  const definition = Object.hasOwn(draft.objects, String(kind)) ? draft.objects[String(kind)] : undefined;
  return definition && isSize(definition.size) ? definition : undefined;
}

/** What the Level's objects are, as far as it is finished, for measuring their mass while mistakes remain. */
export function readSpecs(draft: LevelDraft): ObjectSpec[] {
  return draft.layout.placements.flatMap(({ kind, x, z, onItsSide = false, raised = 0, turn = 0 }) => {
    const definition = readDefinition(draft, kind);
    return definition ? [{ kind, shape: definition.shape, size: definition.size, x, z, onItsSide, raised, turn }] : [];
  });
}

/** The places in the list of placements of everything that starts out hidden beneath furniture. */
export function findHiddenPlacements(draft: LevelDraft): ReadonlySet<number> {
  const known = draft.layout.placements.flatMap(({ kind }, index) => (readDefinition(draft, kind) ? [index] : []));
  return new Set([...findHidden(readSpecs(draft), draft.mechanics).keys()].map((index) => known[index]!));
}

const areNumbers = (...values: unknown[]) => values.every((value) => typeof value === 'number' && Number.isFinite(value));

/** How the ground looks, without any part of it that is unfinished. */
export function readGround({ layout: { ground = {} } }: LevelDraft): LevelFile['layout']['ground'] {
  const { surface = 'meadow', areas = [], paths = [] } = ground;
  return {
    surface,
    areas: areas
      .map(({ turn = 0, ...area }) => ({ ...area, turn }))
      .filter(({ x, z, width, depth, turn }) => areNumbers(x, z, width, depth, turn) && width > 0 && depth > 0),
    paths: paths
      .map(({ closed = false, corner = 4, ...path }) => ({ ...path, closed, corner }))
      .filter(({ points, width, corner }) => points.length >= 2 && areNumbers(...points.flat(), width, corner) && width > 0 && corner >= 0),
  };
}

/** Every belt that is finished enough to be drawn. */
export function readBelts({ mechanics = [] }: LevelDraft): readonly Conveyor[] {
  return mechanics
    .flatMap((mechanic) => {
      if (mechanic.type !== 'conveyor') return [];
      const { closed = false, corner = 3, width = 2.4, ...rest } = mechanic;
      return [{ ...rest, closed, corner, width }];
    })
    .filter(({ path, corner, width, speed }) => path.length >= 2 && areNumbers(...path.flat(), corner, width, speed) && corner >= 0 && width > 0);
}

/** The ice, currents and waves that are finished enough to be drawn. They are part of the ground. */
export function readGroundMechanics({ mechanics = [] }: LevelDraft): readonly MechanicSettings[] {
  return mechanics.flatMap((mechanic) => {
    if (mechanic.type !== 'ice' && mechanic.type !== 'current' && mechanic.type !== 'waves') return [];
    const finished = finishMechanic(mechanic);
    return finished ? [finished] : [];
  });
}

/** An empty Level, with nothing in it yet but a meadow. */
export function createDraft(): LevelDraft {
  return {
    version: LEVEL_VERSION,
    world: 'farmyard',
    seed: 1,
    timeLimit: 90,
    tierMass: [],
    objects: {},
    targets: [],
    layout: { width: 32, depth: 32, placements: [] },
  };
}
