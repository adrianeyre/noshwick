import type { LevelFile } from '@noshwick/simulation';

/** The size of the grid that a Level's floor is cut into, however large the Level is. */
const COLUMNS = 12;
const ROWS = 10;

/**
 * From here on, two Levels seem to be the same one again. No two designed Levels of a World reach either: at most 0.5 of
 * their layouts and 0.69 of both together are alike. Two layouts of the same pattern usually share 0.5 to 0.6.
 */
export const TOO_ALIKE = { layout: 0.6, both: 0.7 } as const;

/** How alike two Levels are, from 0 for nothing in common to 1 for the same Level. */
export interface Likeness {
  /** How far the same parts of both floors are taken up, whichever way round they are. */
  readonly layout: number;
  /** How far the same kinds stand about in the same numbers. */
  readonly kinds: number;
  /** The mean of both. */
  readonly both: number;
}

const sumOf = (amounts: ReadonlyMap<string | number, number>) => [...amounts.values()].reduce((total, amount) => total + amount, 0);

/** What two sets of amounts share, out of everything that either has. */
function share(a: ReadonlyMap<string | number, number>, b: ReadonlyMap<string | number, number>): number {
  const [allOfA, allOfB] = [sumOf(a) || 1, sumOf(b) || 1];
  let [common, either] = [0, 0];
  for (const key of new Set([...a.keys(), ...b.keys()])) {
    const [inA, inB] = [(a.get(key) ?? 0) / allOfA, (b.get(key) ?? 0) / allOfB];
    common += Math.min(inA, inB);
    either += Math.max(inA, inB);
  }
  return either === 0 ? 1 : common / either;
}

/** How much of each cell of the floor is taken up. A long object counts in the cell that its middle is in. */
function occupy({ objects, layout }: LevelFile): Map<number, number> {
  const cells = new Map<number, number>();
  for (const { kind, x, z } of layout.placements) {
    const column = Math.min(COLUMNS - 1, Math.max(0, Math.floor((x / layout.width + 0.5) * COLUMNS)));
    const row = Math.min(ROWS - 1, Math.max(0, Math.floor((z / layout.depth + 0.5) * ROWS)));
    const [width, , depth] = objects[kind]!.size;
    // The side of its footprint and not the area, or one building would count for more than all the rest.
    const amount = Math.sqrt(width * depth);
    cells.set(row * COLUMNS + column, (cells.get(row * COLUMNS + column) ?? 0) + amount);
  }
  return cells;
}

/** The same floor seen in a mirror. Whole cells change places, so that comparing two Levels gives the same either way. */
const mirror = (cells: ReadonlyMap<number, number>, flipX: boolean, flipZ: boolean) =>
  new Map([...cells].map(([cell, amount]) => {
    const [column, row] = [cell % COLUMNS, Math.floor(cell / COLUMNS)];
    return [(flipZ ? ROWS - 1 - row : row) * COLUMNS + (flipX ? COLUMNS - 1 - column : column), amount];
  }));

function countKinds({ layout }: LevelFile): Map<string, number> {
  const counts = new Map<string, number>();
  for (const { kind } of layout.placements) counts.set(kind, (counts.get(kind) ?? 0) + 1);
  return counts;
}

/** Compares two Levels. A mirrored copy counts as a copy, and so does one that is only larger. */
export function compareLevels(a: LevelFile, b: LevelFile): Likeness {
  const [own, others] = [occupy(a), occupy(b)];
  const layout = Math.max(...[false, true].flatMap((flipX) => [false, true].map((flipZ) => share(own, mirror(others, flipX, flipZ)))));
  const kinds = share(countKinds(a), countKinds(b));
  return { layout, kinds, both: (layout + kinds) / 2 };
}

export const areTooAlike = ({ layout, both }: Likeness) => layout >= TOO_ALIKE.layout || both >= TOO_ALIKE.both;

export interface Pair extends Likeness {
  readonly names: readonly [string, string];
}

/** Compares every two Levels of a World, with the most alike first. */
export function comparePairs(levels: ReadonlyMap<string, LevelFile>): Pair[] {
  const all = [...levels];
  return all
    .flatMap(([name, level], index) => all.slice(index + 1).map(([other, otherLevel]): Pair => ({ names: [name, other], ...compareLevels(level, otherLevel) })))
    .toSorted((one, other) => other.both - one.both);
}
