import type { ObjectSpec } from './objects.ts';
import { sinCos } from './vector.ts';

/** A straight wall on the ground. Its length runs along x before it is turned, as an object's width does. */
export interface Solid {
  /** Its middle. */
  readonly x: number;
  readonly z: number;
  readonly halfLength: number;
  readonly halfThickness: number;
  /** Of the angle that it is turned about the vertical. */
  readonly sin: number;
  readonly cos: number;
  /** Metres of roundness added all the way around it, or nothing. A person is a point with only this. */
  readonly rounding?: number;
}

interface Point {
  readonly x: number;
  readonly z: number;
}

/** A point as metres along a wall and across it, from its middle. */
function toWall({ x, z, sin, cos }: Solid, point: Point): readonly [along: number, across: number] {
  const dx = point.x - x;
  const dz = point.z - z;
  return [dx * cos - dz * sin, dx * sin + dz * cos];
}

const limit = (value: number, most: number) => Math.min(most, Math.max(-most, value));

export interface Nearest {
  /** Metres to the wall, or less than 0 inside it. */
  readonly away: number;
  /** The direction straight away from the wall. */
  readonly x: number;
  readonly z: number;
}

/** How far a point is from a wall, and which way leads away from it. */
export function nearestTo(solid: Solid, point: Point): Nearest {
  const { halfLength, halfThickness, sin, cos, rounding = 0 } = solid;
  const [along, across] = toWall(solid, point);
  let alongAway = along - limit(along, halfLength);
  let acrossAway = across - limit(across, halfThickness);
  let away = Math.sqrt(alongAway * alongAway + acrossAway * acrossAway);
  if (away === 0) {
    // Inside it, the nearer side is the way out.
    alongAway = 0;
    acrossAway = across < 0 ? -1 : 1;
    away = Math.abs(across) - halfThickness;
  } else {
    alongAway /= away;
    acrossAway /= away;
  }
  return { away: away - rounding, x: alongAway * cos + acrossAway * sin, z: acrossAway * cos - alongAway * sin };
}

/** Whether a straight line passes within `margin` of a wall, measured square to its sides. */
export function crossesSolid(solid: Solid, from: Point, to: Point, margin = 0): boolean {
  return enterSolid(solid, from, to, margin) < 1;
}

/** The share of a straight line, from 0 to 1, before it comes within `margin` of a wall. It is 1 if it never does. */
export function enterSolid(solid: Solid, from: Point, to: Point, margin = 0): number {
  const start = toWall(solid, from);
  const end = toWall(solid, to);
  let enter = 0;
  let leave = 1;
  for (const axis of [0, 1] as const) {
    const half = (axis === 0 ? solid.halfLength : solid.halfThickness) + margin;
    const step = end[axis] - start[axis];
    if (step === 0) {
      if (Math.abs(start[axis]) >= half) return 1;
      continue;
    }
    const a = (-half - start[axis]) / step;
    const b = (half - start[axis]) / step;
    enter = Math.max(enter, Math.min(a, b));
    leave = Math.min(leave, Math.max(a, b));
  }
  return enter < leave ? enter : 1;
}

/** How far two things may overlap and still count as only touching, in metres. */
const TOUCHING = 0.01;

/** Whether an object starts inside a wall. One turned at random is judged by the furthest that it could reach. */
export function overlapsSolid(solid: Solid, { shape, size: [width, height, depth], x, z, onItsSide, turn = 0 }: ObjectSpec): boolean {
  const alongX = (onItsSide ? height : width) / 2;
  const alongZ = depth / 2;
  const isRound = shape === 'sphere' || (shape === 'cylinder' && !onItsSide);
  if (isRound || turn === 'random') {
    const reach = isRound ? alongX : Math.sqrt(alongX * alongX + alongZ * alongZ);
    return nearestTo(solid, { x, z }).away < reach - TOUCHING;
  }
  const [sin, cos] = sinCos(turn);
  const { halfLength, halfThickness } = solid;
  // How far each reaches along the other's sides. They are apart if there is a gap along any of the four.
  const across = Math.abs(cos * solid.cos + sin * solid.sin);
  const aslant = Math.abs(sin * solid.cos - cos * solid.sin);
  const [along, over] = toWall(solid, { x, z });
  if (Math.abs(along) >= halfLength + alongX * across + alongZ * aslant - TOUCHING) return false;
  if (Math.abs(over) >= halfThickness + alongX * aslant + alongZ * across - TOUCHING) return false;
  const dx = solid.x - x;
  const dz = solid.z - z;
  if (Math.abs(dx * cos - dz * sin) >= alongX + halfLength * across + halfThickness * aslant - TOUCHING) return false;
  return Math.abs(dx * sin + dz * cos) < alongZ + halfLength * aslant + halfThickness * across - TOUCHING;
}

/** The most times that a hole is pushed out of one wall and then another before there is no room for it. */
const MOST_PUSHES = 24;
/** Metres that the rim may be inside a wall, which can't be seen. */
const SLACK = 1e-4;

export interface Kept extends Point {
  /** The ways that point straight out of every wall that the hole touches. */
  readonly pushes: readonly Point[];
}

/**
 * Moves a hole out of every wall that it overlaps, by the shortest way, and keeps it within the edge of the Level.
 * Returns null if there is no room for it nearby.
 */
export function keepOut(point: Point, radius: number, solids: readonly Solid[], furthestX: number, furthestZ: number): Kept | null {
  let { x, z } = point;
  const pushes: Point[] = [];
  for (let push = 0; push < MOST_PUSHES; push += 1) {
    let isClear = true;
    for (const solid of solids) {
      const nearest = nearestTo(solid, { x, z });
      const inside = radius - nearest.away;
      if (inside <= SLACK) continue;
      x += nearest.x * inside;
      z += nearest.z * inside;
      pushes.push({ x: nearest.x, z: nearest.z });
      isClear = false;
    }
    x = limit(x, furthestX);
    z = limit(z, furthestZ);
    if (isClear) return { x, z, pushes };
  }
  return null;
}

/** Takes away the part of a movement that leads into walls, so that what is left slides along them. */
export function slideAlong(movement: Point, pushes: readonly Point[]): Point {
  let { x, z } = movement;
  for (const push of pushes) {
    const into = x * push.x + z * push.z;
    if (into >= 0) continue;
    x -= into * push.x;
    z -= into * push.z;
  }
  return { x, z };
}
