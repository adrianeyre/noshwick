import { Loop, roundCorners, sinCos, type Spot } from '@noshwick/simulation';
import type { Area, Plan } from './plan.ts';

/** The whole turn in degrees that is nearest to a direction, where 0 faces south and 90 east. It needs no arctangent, which engines may round differently. */
export function headingOf(dx: number, dz: number): number {
  let best = 0;
  let most = -Infinity;
  for (let turn = -179; turn <= 180; turn += 1) {
    const [sin, cos] = sinCos(turn);
    const along = sin * dx + cos * dz;
    if (along <= most) continue;
    most = along;
    best = turn;
  }
  return best;
}

/** The corners of a rectangle, in the order in which one drives round it: north along its east side first, or the other way. */
export function cornersOf({ x, z, width, depth }: Area, isReversed = false): Spot[] {
  const corners: Spot[] = [[x + width / 2, z + depth / 2], [x + width / 2, z - depth / 2], [x - width / 2, z - depth / 2], [x - width / 2, z + depth / 2]];
  return isReversed ? corners.toReversed() : corners;
}

/** Puts water on the ground, where only what is placed as `free` stands, such as boats. */
export function flood(plan: Plan, area: Area): void {
  plan.area('sea', area);
  plan.keepArea(area);
}

/** Puts things on a line, facing the way that it runs, and returns which kinds found room. */
export function putAlong(plan: Plan, points: readonly Spot[], corner: number, closed: boolean, kinds: readonly string[], every: number, { from = 0, until = 0, most = Infinity } = {}): string[] {
  const line = new Loop(roundCorners(points, corner, closed), closed);
  const length = line.length - from - until;
  const count = Math.min(most, Math.max(1, Math.floor(length / every)));
  const placed = new Set<string>();
  for (let index = 0; index < count; index += 1) {
    const along = from + (closed ? index : index + 0.5) * (length / count);
    const [x, z] = line.at(along);
    const [backX, backZ] = line.at(along - 0.3);
    const [onX, onZ] = line.at(along + 0.3);
    const kind = kinds[index % kinds.length]!;
    if (plan.put(kind, x, z, { turn: headingOf(onX - backX, onZ - backZ), free: true })) placed.add(kind);
  }
  return [...placed];
}
