import type { ObjectSpec } from '../objects.ts';
import { Loop, roundCorners, type Spot } from '../path.ts';
import type { ConveyorSettings } from './conveyor.ts';

/** Metres between the places at which a belt is compared with what is around it. */
const SAMPLE = 0.5;

const directionOf = ([ax, az]: Spot, [bx, bz]: Spot): Spot => {
  const long = Math.sqrt((bx - ax) * (bx - ax) + (bz - az) * (bz - az)) || 1;
  return [(bx - ax) / long, (bz - az) / long];
};

/** The shape of a conveyor: a strip along a line that runs from its first point to its last. */
export class Belt {
  readonly line: Loop;
  readonly width: number;
  readonly closed: boolean;
  readonly start: Spot;
  readonly end: Spot;
  /** The way that things move as they come onto it and as they leave it. */
  readonly into: Spot;
  readonly out: Spot;
  readonly #least: Spot;
  readonly #most: Spot;

  constructor({ path, corner, width, closed }: Pick<ConveyorSettings, 'path' | 'corner' | 'width' | 'closed'>) {
    const points = roundCorners(path, corner, closed);
    this.line = new Loop(points, closed);
    this.width = width;
    this.closed = closed;
    this.start = points[0]!;
    this.end = points.at(-1)!;
    this.into = directionOf(points[0]!, points[1]!);
    this.out = directionOf(points.at(-2)!, points.at(-1)!);
    const reach = (axis: 0 | 1, choose: (...values: number[]) => number) => choose(...points.map((point) => point[axis]));
    this.#least = [reach(0, Math.min) - width / 2, reach(1, Math.min) - width / 2];
    this.#most = [reach(0, Math.max) + width / 2, reach(1, Math.max) + width / 2];
  }

  /** How many metres along the belt a spot is, or null if it isn't on it. */
  placeOf([x, z]: Spot): number | null {
    if (x < this.#least[0] || x > this.#most[0] || z < this.#least[1] || z > this.#most[1]) return null;
    const { along, away } = this.line.nearest([x, z]);
    if (away > this.width / 2 || this.isPastEnd([x, z], along)) return null;
    const isBefore = !this.closed && along === 0 && (x - this.start[0]) * this.into[0] + (z - this.start[1]) * this.into[1] < 0;
    return isBefore ? null : along;
  }

  /** Whether a spot has reached the end, where things leave the belt. A closed belt has none. */
  isPastEnd([x, z]: Spot, along = this.line.nearest([x, z]).along): boolean {
    if (this.closed || along < this.line.length) return false;
    return (x - this.end[0]) * this.out[0] + (z - this.end[1]) * this.out[1] >= 0;
  }

  /** The way that the belt moves at some metres along it. */
  headingAt(along: number): Spot {
    const { line, closed } = this;
    if (closed) return directionOf(line.at(along - SAMPLE / 2), line.at(along + SAMPLE / 2));
    const from = Math.min(Math.max(0, along - SAMPLE / 2), line.length - SAMPLE / 2);
    return directionOf(line.at(from), line.at(from + SAMPLE / 2));
  }

  /** Where the middle of the belt will be some metres further on, as if it carried straight on past its end. */
  ahead(along: number, metres: number): Spot {
    const past = this.closed ? 0 : Math.max(0, along + metres - this.line.length);
    const [x, z] = this.line.at(along + metres);
    return [x + this.out[0] * past, z + this.out[1] * past];
  }

  /** Places along the middle of the belt, close enough together that nothing fits between them. */
  sample(): readonly { readonly along: number; readonly spot: Spot }[] {
    const count = Math.max(1, Math.ceil(this.line.length / SAMPLE));
    return Array.from({ length: this.closed ? count : count + 1 }, (_, index) => {
      const along = (index / count) * this.line.length;
      return { along, spot: this.line.at(along) };
    });
  }

  /** Whether this belt ends on another, which then carries things on. */
  joins(other: Belt): boolean {
    return other !== this && !this.closed && other.line.nearest(this.end).away <= other.width / 2;
  }
}

/** Where things that leave an open end come to rest: up to this many metres beyond it, as a share of the belt's width. */
export const RUN_OFF = 1;

/** A belt as a player can find it: a switch lets it run either way. */
export interface TurnableBelt {
  readonly belt: Belt;
  /** The same belt turned round, if it has a switch. */
  readonly back?: Belt;
}

export function turnable(settings: ConveyorSettings): TurnableBelt {
  const belt = new Belt(settings);
  return settings.switch ? { belt, back: new Belt({ ...settings, path: settings.path.toReversed() }) } : { belt };
}

/**
 * Every way that things can go for an object that is left alone, each as the places at which it can then be swallowed.
 * One on a belt that goes round passes all of it again and again. One on a belt with an end is soon beyond that end, or
 * on the belt that it joins. With a switch it may be taken to either end, and nothing brings it back from there.
 */
export function placesOf(belts: readonly TurnableBelt[], { x, z }: Pick<ObjectSpec, 'x' | 'z'>): readonly (readonly Spot[])[] {
  const start: Spot = [x, z];
  const first = belts.find(({ belt }) => belt.placeOf(start) !== null);
  if (!first) return [[start]];
  const every = belts.map(({ belt }) => belt);
  const there = follow(first.belt, every);
  if (!first.back || first.belt.closed) return [there];
  // Turned round, it ends where it began, which must not count as joining itself.
  return [there, follow(first.back, every.filter((belt) => belt !== first.belt))];
}

/** Where a belt takes things, along with the belts that it leads to. */
function follow(first: Belt, belts: readonly Belt[]): readonly Spot[] {
  let belt = first;
  // Belts that lead into each other in a ring are followed only once around.
  for (const seen = new Set<Belt>(); !belt.closed && !seen.has(belt); ) {
    seen.add(belt);
    const { end, out, width } = belt;
    const next = belts.find((each) => belt.joins(each));
    if (!next) return [[end[0] + out[0] * width * RUN_OFF, end[1] + out[1] * width * RUN_OFF]];
    belt = next;
  }
  return belt.sample().map(({ spot }) => spot);
}
