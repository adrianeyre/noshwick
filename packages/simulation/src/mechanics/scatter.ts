import { halfExtent } from '../objects.ts';
import { STEP, toTicks } from '../physics.ts';
import { nearestTo } from '../solid.ts';
import { sinCos } from '../vector.ts';
import type { Moment, MovableObject } from './mechanic.ts';

/** An object lies on the ground once its lowest point is this near to it, in metres. */
export const ON_THE_GROUND = 0.12;
/** Seconds after which something that can't get on slides another way, and the share of its speed that counts as getting on. */
const STUCK = 0.5;
const GETTING_ON = 0.4;
/** The least of its speed that an object scatters with, so that they don't all go equally far. */
const SLOWEST = 0.5;
/** Metres per second at which a fallen object slides out from a place beside a wall that the hole can't get to. */
const SLIDING_OUT = 1.5;

/** Something that came down and may have come to rest on something else. */
export interface Fallen {
  readonly object: MovableObject;
  /** Null until it scatters. Then the way that it goes, in metres per second. */
  way: { readonly x: number; readonly z: number } | null;
  /** Steps for which it has been held up above the ground. */
  stuck: number;
}

/** Height of the lowest point of an object above the ground, in metres. */
export function lowestPoint({ state: { spec, position, rotation } }: MovableObject): number {
  return position[1] - halfExtent(spec, rotation, 1);
}

/** Keeps fallen things sliding until they lie on open ground, so that the hole can reach all of them. */
export class Scatter {
  readonly #speed: number;
  readonly #random: () => number;

  /** `speed` is the most metres per second at which anything slides. */
  constructor(speed: number, random: () => number) {
    this.#speed = speed;
    this.#random = random;
  }

  /** Sends something off in a direction of its own. */
  send(piece: Fallen): void {
    const [sin, cos] = sinCos(this.#random() * 360);
    const speed = this.#speed * (SLOWEST + (1 - SLOWEST) * this.#random());
    piece.way = { x: cos * speed, z: sin * speed };
    piece.object.push(piece.way.x, piece.way.z);
    piece.stuck = 0;
  }

  /** Moves something that was sent off, for one step. */
  slide(piece: Fallen, { area, solids }: Pick<Moment, 'area' | 'solids'>): void {
    const { object } = piece;
    const { position: [x, , along], previous } = object.state;
    const lowest = lowestPoint(object);
    if (lowest > ON_THE_GROUND) {
      const { x: wayX, z: wayZ } = piece.way!;
      const speed = ((x - previous.position[0]) * wayX + (along - previous.position[2]) * wayZ) / STEP;
      const isGettingOn = speed > GETTING_ON * (wayX * wayX + wayZ * wayZ);
      piece.stuck = isGettingOn ? 0 : piece.stuck + 1;
      if (piece.stuck > toTicks(STUCK)) this.send(piece);
      object.carry(piece.way!.x, piece.way!.z);
      return;
    }
    piece.stuck = 0;
    // As far from a wall as from the edge of the Level, or the round hole couldn't reach it in a corner.
    for (const solid of lowest < -ON_THE_GROUND ? [] : solids) {
      const nearest = nearestTo(solid, { x, z: along });
      if (nearest.away < area.margin) object.carry(nearest.x * SLIDING_OUT, nearest.z * SLIDING_OUT);
    }
  }
}
