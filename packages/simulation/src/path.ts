/** A spot on the ground: x and z in metres from the middle of the Level. */
export type Spot = readonly [x: number, z: number];

/** Metres between the points that a rounded corner is made of. */
const CORNER_STEP = 0.5;

const distance = ([ax, az]: Spot, [bx, bz]: Spot) => Math.sqrt((ax - bx) * (ax - bx) + (az - bz) * (az - bz));
const between = ([ax, az]: Spot, [bx, bz]: Spot, share: number): Spot => [ax + (bx - ax) * share, az + (bz - az) * share];

/**
 * Rounds the corners of a line through some points. The curve starts and ends up to `radius` metres from
 * each corner, or half way to the next one if that is nearer. A closed line also joins its end to its start.
 * `apart` is how many metres there are at most between the points of a curve.
 */
export function roundCorners(points: readonly Spot[], radius: number, closed: boolean, apart = CORNER_STEP): readonly Spot[] {
  return points.flatMap((corner, index) => {
    const isEnd = !closed && (index === 0 || index === points.length - 1);
    if (isEnd || radius === 0) return [corner];
    const before = points[(index + points.length - 1) % points.length]!;
    const after = points[(index + 1) % points.length]!;
    const start = between(corner, before, Math.min(0.5, radius / distance(corner, before)));
    const end = between(corner, after, Math.min(0.5, radius / distance(corner, after)));
    const steps = Math.max(2, Math.ceil((distance(start, corner) + distance(corner, end)) / apart));
    // A quadratic Bézier curve, which needs no trigonometry and so is the same in every engine.
    return Array.from({ length: steps + 1 }, (_, step) => {
      const share = step / steps;
      return between(between(start, corner, share), between(corner, end, share), share);
    });
  });
}

/** Whether the straight lines from a to b and from c to d cross. */
export function linesCross(a: Spot, b: Spot, c: Spot, d: Spot): boolean {
  const side = (from: Spot, to: Spot, point: Spot) =>
    (to[0] - from[0]) * (point[1] - from[1]) - (to[1] - from[1]) * (point[0] - from[0]);
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

export interface NearestPlace {
  /** Metres along the line. */
  readonly along: number;
  /** Metres from the line. */
  readonly away: number;
}

/** A line that can be measured along. It is closed, with its end joined to its start, unless it is said to be open. */
export class Loop {
  readonly points: readonly Spot[];
  readonly #closed: boolean;
  /** Metres from the start to the beginning of each straight part. */
  readonly #starts: readonly number[];
  readonly length: number;

  constructor(points: readonly Spot[], closed = true) {
    this.points = points;
    this.#closed = closed;
    const starts: number[] = [];
    let length = 0;
    points.forEach((point, index) => {
      if (!closed && index === points.length - 1) return;
      starts.push(length);
      length += distance(point, points[(index + 1) % points.length]!);
    });
    this.#starts = starts;
    this.length = length;
  }

  /** Brings a distance along the line to between 0 and its length. An open line stops at its ends. */
  wrap(along: number): number {
    if (!this.#closed) return Math.min(this.length, Math.max(0, along));
    const rest = along % this.length;
    return rest < 0 ? rest + this.length : rest;
  }

  /** The spot some metres along the line. */
  at(along: number): Spot {
    const wrapped = this.wrap(along);
    let index = this.#starts.length - 1;
    while (this.#starts[index]! > wrapped) index -= 1;
    const from = this.points[index]!;
    const to = this.points[(index + 1) % this.points.length]!;
    const long = distance(from, to);
    return long === 0 ? from : between(from, to, (wrapped - this.#starts[index]!) / long);
  }

  /** The place on the line that is nearest to a spot, looking only within `reach` metres along it of `around`. */
  nearest(spot: Spot, around = 0, reach = Infinity): NearestPlace {
    let best: NearestPlace = { along: this.wrap(around), away: Infinity };
    this.#starts.forEach((start, index) => {
      const from = this.points[index]!;
      const to = this.points[(index + 1) % this.points.length]!;
      const long = distance(from, to);
      if (long === 0) return;
      const dot = ((spot[0] - from[0]) * (to[0] - from[0]) + (spot[1] - from[1]) * (to[1] - from[1])) / long;
      const within = Math.min(long, Math.max(0, dot));
      const along = this.wrap(start + within);
      const apart = this.#closed ? this.wrap(along - around) : Math.abs(along - around);
      if ((this.#closed ? Math.min(apart, this.length - apart) : apart) > reach) return;
      const away = distance(spot, between(from, to, within / long));
      if (away < best.away) best = { along, away };
    });
    return best;
  }
}
