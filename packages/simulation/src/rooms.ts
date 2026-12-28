import { Grid, type Marks } from './grid.ts';
import { tierRadius } from './growth.ts';
import type { LevelSpec } from './level.ts';
import { toSolid } from './obstacles.ts';
import { crossesSolid, type Solid } from './solid.ts';

interface Spot {
  readonly x: number;
  readonly z: number;
}

interface TierRoom {
  /** Where a hole of this Tier can be and still get to everywhere else that has room for it. */
  readonly open: Marks;
  /** Places that a smaller hole can get into, but that shut in one of this Tier. */
  readonly traps: readonly Spot[];
  /** Whether the hole has room for this Tier anywhere. */
  readonly hasRoom: boolean;
}

/**
 * Where the hole has room at each Tier. A hole that grew in a place whose ways out are all too narrow would be
 * trapped, so it only widens where it would still be free (ADR-0008), and the Level checks report every such place.
 * Gates count as open, because the hole can open them.
 */
export class Rooms {
  readonly #grid: Grid;
  readonly #walls: readonly Solid[];
  readonly tiers: readonly TierRoom[];

  constructor({ width, depth, tierMass, obstacles = [] }: Pick<LevelSpec, 'width' | 'depth' | 'tierMass' | 'obstacles'>) {
    const grid = new Grid(width, depth);
    this.#grid = grid;
    this.#walls = obstacles.flatMap((item) => (item.type === 'wall' ? [toSolid(item)] : []));
    // A Shrunken hole can get into narrower places, and then recovers there.
    const narrowest = obstacles.reduce((least, item) => (item.type === 'bomb' ? Math.min(least, item.scale) : least), 1);

    const start = grid.findRoom(tierRadius(1), this.#walls);
    const first = grid.nearest(start, 0, 0, grid.cell);
    /** Everywhere that the hole could be by the end of the Tier before. */
    let before: Marks = grid.mark(first < 0 ? [] : grid.spread(start, first, grid.mark()));
    this.tiers = Array.from({ length: tierMass.length + 1 }, (_, index) => {
      const radius = tierRadius(index + 1);
      const room = grid.findRoom(radius, this.#walls);
      const squeezed = narrowest === 1 ? [] : grid.findParts(grid.findRoom(radius * narrowest, this.#walls), before);
      const [largest = [], ...traps] = grid.findParts(room, squeezed.length === 0 ? before : grid.mark(...squeezed));
      const open = grid.mark(largest);
      if (largest.length > 0) before = open;
      return { open, traps: traps.map((part) => this.#middleOf(part)), hasRoom: largest.length > 0 };
    });
  }

  /** Whether a hole that is this wide now could widen to a Tier here, and then still get everywhere. */
  isOpen(tier: number, { x, z, radius }: Spot & { readonly radius: number }): boolean {
    const { open } = this.tiers[tier - 1]!;
    // Widening beside walls pushes it away from them, further in a corner.
    const reach = 1.5 * (tierRadius(tier) - radius) + 2 * this.#grid.cell;
    let isOpen = false;
    this.#grid.near(x, z, reach, (index) => {
      if (isOpen || open[index] !== 1) return;
      const spot = { x: this.#grid.xOf(index), z: this.#grid.zOf(index) };
      isOpen = !this.#walls.some((wall) => crossesSolid(wall, { x, z }, spot));
    });
    return isOpen;
  }

  /** The spot in part of a room that is nearest to its middle. */
  #middleOf(part: readonly number[]): Spot {
    const grid = this.#grid;
    const x = part.reduce((sum, index) => sum + grid.xOf(index), 0) / part.length;
    const z = part.reduce((sum, index) => sum + grid.zOf(index), 0) / part.length;
    const index = grid.nearest(grid.mark(part), x, z, Infinity);
    return { x: grid.xOf(index), z: grid.zOf(index) };
  }
}

const known = new WeakMap<LevelSpec, Rooms>();

/** The rooms of a Level, which are worked out only once, so that playing it again starts at once. */
export function roomsOf(level: LevelSpec): Rooms {
  const rooms = known.get(level) ?? new Rooms(level);
  known.set(level, rooms);
  return rooms;
}
