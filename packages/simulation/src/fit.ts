import type { ObjectSpec } from './objects.ts';

/**
 * Shares of the hole's width, measured by steering a 2 m hole under boxes, balls and cylinders of many
 * sizes. They are slightly cautious, so an object that just fits may be reported as too large.
 */
const WIDEST_FOOTPRINT = 0.95;
const WIDEST_END = 0.7;
const LONGEST_LYING = 1.6;

export interface LyingSides {
  /** Its longest side along the ground, and the side across that. */
  readonly length: number;
  readonly across: number;
  readonly height: number;
}

/** An object's sides as it stands in the Level. */
export function lyingSides({ size: [width, height, depth], onItsSide }: ObjectSpec): LyingSides {
  const [alongX, up] = onItsSide ? [height, width] : [width, height];
  return { length: Math.max(alongX, depth), across: Math.min(alongX, depth), height: up };
}

const diagonal = (a: number, b: number) => Math.sqrt(a * a + b * b);

/** Whether an object is small enough to drop straight in, however it is turned. */
export function dropsIn(spec: ObjectSpec, holeRadius: number): boolean {
  const { length, across } = lyingSides(spec);
  const round = spec.shape === 'sphere' || (spec.shape === 'cylinder' && !spec.onItsSide);
  return (round ? length : diagonal(length, across)) <= 2 * holeRadius * WIDEST_FOOTPRINT;
}

/**
 * Whether a hole of this radius can be expected to swallow an object, either straight down or end first.
 * Only for planning, by the mass check and the Bot: in play, physics decides (ADR-0002).
 */
export function fits(spec: ObjectSpec, holeRadius: number): boolean {
  if (dropsIn(spec, holeRadius)) return true;
  if (spec.shape === 'sphere') return false;
  const { length, across, height } = lyingSides(spec);
  const width = 2 * holeRadius;
  return diagonal(across, height) <= width * WIDEST_END && length <= width * LONGEST_LYING;
}
