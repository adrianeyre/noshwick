import type { Grid, Marks } from './grid.ts';
import { nearestTo, type Solid } from './solid.ts';

interface Spot {
  readonly x: number;
  readonly z: number;
}

/** Something to go around, with how far away the middle of the hole should stay. */
export interface Hazard extends Spot {
  readonly reach: number;
}

/** How much longer a metre over a hazard counts as, so that a route crosses one only if there is hardly another way. */
const DANGER = 25;
/** How far into the edge of a hazard a straight line may cut, in metres. Without this a hole creeps around a curve. */
const CUT = 0.2;
/** The furthest that a route is followed in one straight line, in metres. */
const FURTHEST = 4;

/** Every route for a hole from where it is now, between walls and around hazards. For the Bot. */
export class Routes {
  readonly #grid: Grid;
  readonly #solids: readonly Solid[];
  readonly #radius: number;
  readonly #from: Spot;
  readonly #room: Marks;
  readonly #danger: Marks;
  /** The same without the edges that a straight line may cut across. */
  readonly #core: Marks;
  /** How long the way to each spot is, in metres, with hazards counting for more. */
  readonly #lengths: Float64Array;
  readonly #before: Int32Array;

  constructor(grid: Grid, from: Spot, radius: number, solids: readonly Solid[], hazards: readonly Hazard[]) {
    this.#grid = grid;
    this.#solids = solids;
    this.#radius = radius;
    this.#from = from;
    this.#room = grid.findRoom(radius, solids);
    this.#danger = grid.mark();
    this.#core = grid.mark();
    for (const { x, z, reach } of hazards) {
      grid.near(x, z, reach, (index, away) => {
        this.#danger[index] = 1;
        if (away <= reach - CUT) this.#core[index] = 1;
      });
    }
    this.#lengths = new Float64Array(grid.size).fill(Infinity);
    this.#before = new Int32Array(grid.size).fill(-1);
    this.#explore();
  }

  /** The spot nearest to a point that the hole can get to, within some metres, or null. */
  nearest({ x, z }: Spot, reach: number): { readonly index: number; readonly length: number } | null {
    let best = -1;
    let least = Infinity;
    this.#grid.near(x, z, reach, (index, away) => {
      if (away >= least || this.#lengths[index] === Infinity) return;
      least = away;
      best = index;
    });
    return best < 0 ? null : { index: best, length: this.#lengths[best]! };
  }

  /** The furthest point along the route to a spot that the hole can go straight to. */
  towards(index: number): Spot {
    const points: number[] = [];
    for (let at = index; at >= 0; at = this.#before[at]!) points.push(at);
    const spotOf = (at: number) => ({ x: this.#grid.xOf(at), z: this.#grid.zOf(at) });
    let last = points.at(-1)!;
    for (const at of points.toReversed()) {
      const spot = spotOf(at);
      const dx = spot.x - this.#from.x;
      const dz = spot.z - this.#from.z;
      const away = Math.sqrt(dx * dx + dz * dz);
      // The next step is always possible, though a wall that the hole touches can make it seem blocked.
      if (away > 2.5 * this.#grid.cell && (away > FURTHEST || !this.#isStraight(spot))) break;
      last = at;
    }
    return spotOf(last);
  }

  #isStraight(to: Spot): boolean {
    const { cell } = this.#grid;
    const steps = 24;
    for (let step = 1; step <= steps; step += 1) {
      const share = step / steps;
      const spot = { x: this.#from.x + (to.x - this.#from.x) * share, z: this.#from.z + (to.z - this.#from.z) * share };
      if (this.#solids.some((solid) => nearestTo(solid, spot).away < this.#radius * 0.98)) return false;
      if (step < steps && this.#grid.nearest(this.#core, spot.x, spot.z, cell * 0.8) >= 0) return false;
    }
    return true;
  }

  /** Dijkstra's algorithm, with spots waiting in a binary heap. */
  #explore(): void {
    const grid = this.#grid;
    const lengths = this.#lengths;
    // It may touch a wall, so it starts at the nearest spot that has room.
    const start = grid.nearest(this.#room, this.#from.x, this.#from.z, 4 * grid.cell);
    if (start < 0) return;
    lengths[start] = 0;
    const heap: (readonly [length: number, index: number])[] = [];
    const push = (length: number, index: number) => {
      let place = heap.length;
      heap.push([length, index]);
      while (place > 0) {
        const parent = (place - 1) >> 1;
        if (heap[parent]![0] <= length) break;
        heap[place] = heap[parent]!;
        place = parent;
      }
      heap[place] = [length, index];
    };
    const pop = () => {
      const [first] = heap;
      const last = heap.pop()!;
      if (heap.length > 0) {
        let place = 0;
        for (;;) {
          let child = 2 * place + 1;
          if (child >= heap.length) break;
          if (child + 1 < heap.length && heap[child + 1]![0] < heap[child]![0]) child += 1;
          if (heap[child]![0] >= last[0]) break;
          heap[place] = heap[child]!;
          place = child;
        }
        heap[place] = last;
      }
      return first!;
    };
    push(0, start);
    while (heap.length > 0) {
      const [length, index] = pop();
      if (length > lengths[index]!) continue;
      const column = index % grid.columns;
      const row = Math.floor(index / grid.columns);
      for (let down = -1; down <= 1; down += 1) {
        for (let right = -1; right <= 1; right += 1) {
          if (right === 0 && down === 0) continue;
          if (column + right < 0 || column + right >= grid.columns || row + down < 0 || row + down >= grid.rows) continue;
          const next = index + down * grid.columns + right;
          if (this.#room[next] !== 1) continue;
          const step = grid.cell * (right !== 0 && down !== 0 ? Math.SQRT2 : 1) * (this.#danger[next] === 1 ? DANGER : 1);
          if (length + step >= lengths[next]!) continue;
          lengths[next] = length + step;
          this.#before[next] = index;
          push(length + step, next);
        }
      }
    }
  }
}
