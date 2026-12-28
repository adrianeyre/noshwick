import { nearestTo, type Solid } from './solid.ts';

/** Metres between spots. A gap must be wider than the hole by this much to be sure of being found. */
const CELL = 0.25;
/** The most spots along one side, so that a very large Level doesn't take long. They are then further apart. */
const MOST_CELLS = 400;

/** Marks some of a grid's spots, with 1 for each. */
export type Marks = Uint8Array;

/** The ground as a grid of spots where the middle of the hole could be. One of them is the middle of the Level. */
export class Grid {
  readonly cell: number;
  readonly columns: number;
  readonly rows: number;
  readonly #width: number;
  readonly #depth: number;

  constructor(width: number, depth: number) {
    this.#width = width;
    this.#depth = depth;
    this.cell = Math.max(CELL, Math.max(width, depth) / MOST_CELLS);
    this.columns = 2 * Math.floor(width / 2 / this.cell) + 1;
    this.rows = 2 * Math.floor(depth / 2 / this.cell) + 1;
  }

  get size(): number {
    return this.columns * this.rows;
  }

  xOf(index: number): number {
    return ((index % this.columns) - (this.columns - 1) / 2) * this.cell;
  }

  zOf(index: number): number {
    return (Math.floor(index / this.columns) - (this.rows - 1) / 2) * this.cell;
  }

  /** Every spot within some metres of a point, with its distance. */
  near(x: number, z: number, reach: number, visit: (index: number, away: number) => void): void {
    const middleX = x / this.cell + (this.columns - 1) / 2;
    const middleZ = z / this.cell + (this.rows - 1) / 2;
    const span = reach / this.cell;
    const lastRow = Math.min(this.rows - 1, Math.floor(middleZ + span));
    const lastColumn = Math.min(this.columns - 1, Math.floor(middleX + span));
    for (let row = Math.max(0, Math.ceil(middleZ - span)); row <= lastRow; row += 1) {
      for (let column = Math.max(0, Math.ceil(middleX - span)); column <= lastColumn; column += 1) {
        const dx = column - middleX;
        const dz = row - middleZ;
        const away = Math.sqrt(dx * dx + dz * dz) * this.cell;
        if (away <= reach) visit(row * this.columns + column, away);
      }
    }
  }

  /** The nearest marked spot within some metres of a point, or -1. */
  nearest(marks: Marks, x: number, z: number, reach: number): number {
    let best = -1;
    let least = Infinity;
    this.near(x, z, reach, (index, away) => {
      if (marks[index] !== 1 || away >= least) return;
      least = away;
      best = index;
    });
    return best;
  }

  /** Marks where a hole of some radius fits between the walls and within the edge. */
  findRoom(radius: number, solids: readonly Solid[]): Marks {
    const marks: Marks = new Uint8Array(this.size);
    const furthestX = this.#width / 2 - radius + 1e-9;
    const furthestZ = this.#depth / 2 - radius + 1e-9;
    for (let index = 0; index < marks.length; index += 1) {
      if (Math.abs(this.xOf(index)) <= furthestX && Math.abs(this.zOf(index)) <= furthestZ) marks[index] = 1;
    }
    for (const solid of solids) {
      const reach = solid.halfLength + solid.halfThickness + radius;
      this.near(solid.x, solid.z, reach, (index) => {
        if (marks[index] === 1 && nearestTo(solid, { x: this.xOf(index), z: this.zOf(index) }).away < radius) marks[index] = 0;
      });
    }
    return marks;
  }

  /** The spots beside one, in four directions. */
  #beside(index: number): number[] {
    const column = index % this.columns;
    const beside = [];
    if (column > 0) beside.push(index - 1);
    if (column < this.columns - 1) beside.push(index + 1);
    if (index >= this.columns) beside.push(index - this.columns);
    if (index < this.size - this.columns) beside.push(index + this.columns);
    return beside;
  }

  /** Lists every spot that can be reached from one without leaving the room, and marks them in `seen`. */
  spread(room: Marks, from: number, seen: Marks): number[] {
    const found = [from];
    seen[from] = 1;
    for (let next = 0; next < found.length; next += 1) {
      for (const index of this.#beside(found[next]!)) {
        if (room[index] !== 1 || seen[index] === 1) continue;
        seen[index] = 1;
        found.push(index);
      }
    }
    return found;
  }

  /** The separate parts of a room that some marked spots are in, largest first. */
  findParts(room: Marks, from: Marks): number[][] {
    const seen: Marks = new Uint8Array(this.size);
    const parts: number[][] = [];
    for (let index = 0; index < room.length; index += 1) {
      if (room[index] === 1 && from[index] === 1 && seen[index] !== 1) parts.push(this.spread(room, index, seen));
    }
    return parts.toSorted((a, b) => b.length - a.length);
  }

  mark(...parts: readonly (readonly number[])[]): Marks {
    const marks: Marks = new Uint8Array(this.size);
    for (const part of parts) for (const index of part) marks[index] = 1;
    return marks;
  }
}
