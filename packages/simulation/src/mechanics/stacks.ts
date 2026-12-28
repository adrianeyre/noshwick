import type { ObjectSpec } from '../objects.ts';
import { overlapsSolid } from '../solid.ts';
import { sinCos } from '../vector.ts';

/** How far apart the top of one object and the bottom of another may be and still count as touching, in metres. */
const TOUCHING = 0.02;

/** An object's outline on the ground as a rectangle, with `within` metres taken off every side. */
export function footprint({ shape, size: [width, height, depth], x, z, onItsSide, turn = 0 }: ObjectSpec, within = 0) {
  const isRound = shape !== 'box' && !onItsSide;
  const [sin, cos] = sinCos(isRound || turn === 'random' ? 0 : turn);
  const half = (side: number) => Math.max(0, side / 2 - within);
  return { x, z, halfLength: half(onItsSide ? height : width), halfThickness: half(depth), sin, cos };
}

/** Whether something can stand on an object: only on a flat top, and only if its turn is known. */
function isFlat({ shape, onItsSide, turn }: ObjectSpec): boolean {
  return shape === 'box' ? turn !== 'random' : shape === 'cylinder' && !onItsSide;
}

/** Whether one object starts on top of another. */
export function restsOn(upper: ObjectSpec, lower: ObjectSpec): boolean {
  if (!upper.raised || !isFlat(lower)) return false;
  const top = (lower.raised ?? 0) + (lower.onItsSide ? lower.size[0] : lower.size[1]);
  return Math.abs(upper.raised - top) <= TOUCHING && overlapsSolid(footprint(lower), upper);
}
