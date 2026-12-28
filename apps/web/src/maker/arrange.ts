import { CATALOGUE, FLOORS, type FloorSize, GRID, MOST_THINGS, TURN, WALL_LENGTH } from '@noshwick/levels/player';
import { finishDraft, groundOf, overlap } from '@noshwick/levels/player-check';
import { type LevelDraft, MOST_TIERS, type ObjectSpec, placeObject, type PowerUpType, tierRadius, WALL } from '@noshwick/simulation';
import { addItems, changeItems, type Item, type ItemRef, listItems, moveItems, readItem, turnItems } from '../drafts/draft.ts';

/** Something that can be placed. */
export type Choice = { readonly type: 'object'; readonly kind: string } | { readonly type: 'wall' | 'bomb' } | { readonly type: 'power-up'; readonly powerUp: PowerUpType };

export interface Spot {
  readonly x: number;
  readonly z: number;
}

/** A change to a Level, with what is selected after it. */
export interface Arranged {
  readonly draft: LevelDraft;
  readonly selection: readonly ItemRef[];
}

/** Metres from the edge at which even the widest hole gets beneath anything. The hole of a small Level could go further. */
const MARGIN = (1 - Math.SQRT1_2) * tierRadius(MOST_TIERS);
/** How wide a bomb or a Power-up is. */
const PICKUP = 1;
const BOMB = { scale: 0.6, seconds: 4 };

export const isSameChoice = (a: Choice, b: Choice) => JSON.stringify(a) === JSON.stringify(b);

export const countItems = (draft: LevelDraft): number => listItems(draft).length;
export const isFull = (draft: LevelDraft): boolean => countItems(draft) >= MOST_THINGS;

/** What an item takes up on the ground, as an object. */
function specOf(draft: Pick<LevelDraft, 'objects'>, { list }: Pick<ItemRef, 'list'>, item: Item): ObjectSpec {
  const place = { x: item.x, z: item.z, turn: typeof item.turn === 'number' ? item.turn : 0 };
  if (list === 'placements') {
    const kind = String(item['kind']);
    const { shape, size } = CATALOGUE.kinds[kind] ?? draft.objects[kind]!;
    return { ...place, kind, shape, size };
  }
  if ('length' in item) return { ...place, kind: 'wall', shape: 'box', size: [Number(item['length']), WALL.height, WALL.thickness] };
  return { ...place, kind: 'pickup', shape: 'cylinder', size: [PICKUP, PICKUP, PICKUP] };
}

/** The spot on the grid nearest to another where an item is still within reach of the hole. A wall only has to have its middle on the floor. */
function keepInside({ layout: { width, depth } }: LevelDraft, spec: ObjectSpec, { x, z }: Spot): Spot {
  const { halfExtents } = placeObject(spec, () => 0);
  const clamp = (value: number, side: number, half: number) => {
    const most = Math.max(0, Math.floor((side / 2 - (spec.kind === 'wall' ? 0 : MARGIN + half)) / GRID) * GRID);
    return Math.min(most, Math.max(-most, Math.round(value / GRID) * GRID)) || 0;
  };
  return { x: clamp(x, width, halfExtents[0]), z: clamp(z, depth, halfExtents[2]) };
}

/** The nearest spot to another where an item stands in nothing else, or that spot itself if there is no room anywhere. */
export function findRoom(draft: LevelDraft, spec: ObjectSpec, near: Spot): Spot {
  const others = listItems(draft).map((ref) => specOf(draft, ref, readItem(draft, ref)!));
  const start = keepInside(draft, spec, near);
  const isClear = (spot: Spot) => {
    // The hole starts in the middle, and nothing should be in its way.
    if (spec.kind === 'wall' && overlap({ kind: 'hole', shape: 'cylinder', size: [2.2, 1, 2.2], x: 0, z: 0 }, { ...spec, ...spot })) return false;
    return others.every((other) => !overlap(other, { ...spec, ...spot }));
  };
  const steps = Math.ceil(Math.max(draft.layout.width, draft.layout.depth) / GRID);
  for (let ring = 0; ring <= steps; ring += 1) {
    const spots: Spot[] = [];
    for (let along = -ring; along <= ring; along += 1) {
      for (const [dx, dz] of [[along, -ring], [along, ring], [-ring, along], [ring, along]] as const) spots.push({ x: start.x + dx * GRID, z: start.z + dz * GRID });
    }
    const away = ({ x, z }: Spot) => (x - near.x) ** 2 + (z - near.z) ** 2;
    const found = spots
      .toSorted((a, b) => away(a) - away(b))
      .find((spot) => {
        const inside = keepInside(draft, spec, spot);
        return inside.x === spot.x && inside.z === spot.z && isClear(spot);
      });
    if (found) return found;
  }
  return start;
}

function createItem(choice: Choice, { x, z }: Spot): { readonly list: ItemRef['list']; readonly item: Item } {
  if (choice.type === 'object') return { list: 'placements', item: { kind: choice.kind, x, z, turn: 0 } };
  if (choice.type === 'power-up') return { list: 'powerUps', item: { type: choice.powerUp, x, z } };
  if (choice.type === 'wall') return { list: 'obstacles', item: { type: 'wall', x, z, length: WALL_LENGTH.usual, turn: 0 } };
  return { list: 'obstacles', item: { type: 'bomb', x, z, ...BOMB } };
}

/** Places something at the nearest spot with room for it, and selects it. Returns nothing if the Level is full. */
export function placeChoice(draft: LevelDraft, choice: Choice, near: Spot): Arranged | undefined {
  if (isFull(draft)) return undefined;
  const { list, item } = createItem(choice, near);
  const spot = findRoom(draft, specOf(draft, { list }, item), near);
  const { draft: changed, added } = addItems(draft, [{ list, item: { ...item, ...spot } }]);
  return { draft: finishDraft(changed), selection: added };
}

/** Copies an item to the nearest spot beside it. Returns nothing if the Level is full. */
export function copyItem(draft: LevelDraft, ref: ItemRef): Arranged | undefined {
  const item = readItem(draft, ref);
  if (!item || isFull(draft)) return undefined;
  const spot = findRoom(draft, specOf(draft, ref, item), { x: item.x + GRID, z: item.z });
  const { draft: changed, added } = addItems(draft, [{ list: ref.list, item: { ...item, ...spot } }]);
  return { draft: finishDraft(changed), selection: added };
}

/** Moves an item to a spot, or as near to it as the hole still reaches. */
export function moveTo(draft: LevelDraft, ref: ItemRef, to: Spot): LevelDraft {
  const item = readItem(draft, ref);
  if (!item) return draft;
  const spot = keepInside(draft, specOf(draft, ref, item), to);
  return spot.x === item.x && spot.z === item.z ? draft : moveItems(draft, [ref], spot.x - item.x, spot.z - item.z);
}

export const canTurn = (ref: ItemRef, item: Item): boolean => ref.list === 'placements' || 'length' in item;

/** Turns an item by a step. One at the edge moves in if it is longer that way. */
export function turnItem(draft: LevelDraft, ref: ItemRef): LevelDraft {
  const item = readItem(draft, ref);
  if (!item || !canTurn(ref, item)) return draft;
  const turned = turnItems(draft, [ref], TURN);
  return moveTo(turned, ref, item);
}

/** Makes a wall longer or shorter by a metre. */
export function resizeWall(draft: LevelDraft, ref: ItemRef, by: number): LevelDraft {
  return changeItems(draft, [ref], (item) => ('length' in item ? { ...item, length: Math.min(WALL_LENGTH.most, Math.max(WALL_LENGTH.least, Number(item['length']) + by)) } : item));
}

/** What is outside a smaller floor stays where it is, so that a larger one brings it back. The checks say so meanwhile. */
export function resizeFloor(draft: LevelDraft, size: FloorSize): LevelDraft {
  return { ...draft, layout: { ...draft.layout, width: FLOORS[size], depth: FLOORS[size] } };
}

/** Moves the Level to another World. What is in it already stays. */
export function changeWorld(draft: LevelDraft, world: string): LevelDraft {
  return { ...draft, world, layout: { ...draft.layout, ground: { surface: groundOf(world) } } };
}
