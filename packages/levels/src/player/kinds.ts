import type { Material, Shape, Surface } from '@noshwick/simulation';
import catalogue from '../../player-kinds.json' with { type: 'json' };
import order from '../../player-link-order.json' with { type: 'json' };

/** A kind of object as the game gives it to every Player Level. */
export interface PlayerKind {
  readonly shape: Shape;
  readonly size: readonly [width: number, height: number, depth: number];
  readonly material: Material;
}

export interface PlayerWorld {
  /** What the ground is covered with. */
  readonly surface: Surface;
  /** The kinds that the Level maker offers in this World. */
  readonly kinds: readonly string[];
}

/** What `pnpm kinds:collect` writes. */
export interface Catalogue {
  readonly worlds: Readonly<Record<string, PlayerWorld>>;
  readonly kinds: Readonly<Record<string, PlayerKind>>;
  /** Kinds whose model has been removed or renamed, each with the one that takes its place in Levels that players have already made. */
  readonly replaced: Readonly<Record<string, string>>;
}

export const CATALOGUE = catalogue as unknown as Catalogue;

/**
 * Links give each World and kind by its place in these lists. So names are only ever added at the end, and never moved or
 * removed, even when a kind has been replaced: links that people have sent can't be changed.
 */
export interface LinkOrder {
  readonly worlds: readonly string[];
  readonly kinds: readonly string[];
}
export const LINK_ORDER: LinkOrder = order;

/** The Worlds that a Player Level can be in, as Level files write them, such as "building site". */
export const PLAYER_WORLDS: readonly string[] = Object.keys(CATALOGUE.worlds);

/** A kind that the game knows, by its name now, or nothing for any other name. */
export function findKind(name: unknown, { kinds, replaced }: Pick<Catalogue, 'kinds' | 'replaced'> = CATALOGUE): string | undefined {
  if (typeof name !== 'string') return undefined;
  const now = Object.hasOwn(replaced, name) ? replaced[name]! : name;
  return Object.hasOwn(kinds, now) ? now : undefined;
}
