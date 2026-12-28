import { lyingSides } from '../fit.ts';
import { halfExtent, massOf, type ObjectSpec } from '../objects.ts';
import { STEP } from '../physics.ts';
import { nearestTo, slideAlong } from '../solid.ts';
import type { Quat, Vec3 } from '../vector.ts';
import type { Moment, MovableObject } from './mechanic.ts';

/** How strongly some water pushes. */
export interface Force {
  /** Metres per second at which it would move something without any mass. */
  readonly speed: number;
  /** Mass from which it can't move an object at all. */
  readonly heaviest: number;
}

interface Way {
  readonly x: number;
  readonly z: number;
}

/**
 * Metres per second by which an object gains or loses speed in a second. It is far less than friction could do, because
 * something tall would trip over its own base if it stopped at once where the water ends.
 */
const EASING = 3.5;
/** Metres per second below which an object has come to rest. */
const RESTING = 0.05;
/** Metres per second at which water takes an object back to where the hole can reach it. */
const WASHING_OUT = 1.5;
/** Metres before the nearest that an object may be to a wall at which nothing pushes it any nearer, which leaves room for a queue. */
const SLOWING = 1.5;
/** The lowest point of an object on the ground is within this many metres of it. */
const ON_THE_GROUND = 0.12;

const STILL: Way = { x: 0, z: 0 };

/** Metres per second at which water moves an object of some mass. The lighter it is, the faster, and so the further. */
export function washSpeed(mass: number, { speed, heaviest }: Force): number {
  return speed * Math.max(0, 1 - mass / heaviest);
}

/** Whether an object stands on the ground, and not on something else or in the opening. */
export function isOnGround(spec: ObjectSpec, [, y]: Vec3, rotation: Quat): boolean {
  return Math.abs(y - halfExtent(spec, rotation, 1)) <= ON_THE_GROUND;
}

/** How far the middle of an object must stay from a wall, so that even the widest hole can get beneath it in a corner. */
function roomFor({ state: { spec } }: MovableObject, { area }: Moment): number {
  return area.margin + lyingSides(spec).across / 2;
}

/** The current speed eased towards the one that the water gives. */
function ease(from: Way, to: Way): Way {
  const [dx, dz] = [to.x - from.x, to.z - from.z];
  const change = Math.sqrt(dx * dx + dz * dz);
  const share = change === 0 ? 0 : Math.min(1, (EASING * STEP) / change);
  return { x: from.x + dx * share, z: from.z + dz * share };
}

/**
 * Moving water that pushes objects. Every Mechanic that has some shares it, so that all water feels alike: the
 * sprinklers of the Garden decide where their jets are, and the tide of the Harbour decides what is afloat and which way it runs.
 *
 * In each step, call `push` for whatever is in the water, and then `flow` once. Water never takes an object to where
 * the hole can't reach it. It pushes along walls and not into them, and brings back what is pushed too near to one by
 * another object. The edge of the Level needs no such care, because physics keeps objects far enough from it.
 */
export class Water {
  /** How fast each object that is on the move goes with the water, in metres per second. */
  readonly #speeds = new Map<MovableObject, Way>();
  /** What is pushed in this step, and how fast the water would have it go. */
  readonly #pushed = new Map<MovableObject, Way>();
  /** Whether any object has been moved yet, by the water itself or by something that the water moved. */
  #hasFlowed = false;

  /** Pushes an object for this step. `way` is where the water goes, and its length a share of the full strength. */
  push(object: MovableObject, way: Way, force: Force, moment: Moment): void {
    const { spec, position: [x, , z] } = object.state;
    const speed = washSpeed(massOf(spec), force);
    if (speed === 0 || moment.fixed.has(spec.kind)) return;
    const room = roomFor(object, moment) + SLOWING;
    const walls = moment.solids.map((solid) => nearestTo(solid, { x, z })).filter(({ away }) => away < room);
    const { x: addX, z: addZ } = slideAlong({ x: way.x * speed, z: way.z * speed }, walls);
    const { x: atX, z: atZ } = this.#pushed.get(object) ?? STILL;
    this.#pushed.set(object, { x: atX + addX, z: atZ + addZ });
  }

  /** Moves everything that was pushed in this step, and slows down what the water has left. */
  flow(moment: Moment): void {
    if (this.#pushed.size > 0) this.#hasFlowed = true;
    if (!this.#hasFlowed) return;
    for (const object of moment.objects) {
      const speed = this.#speeds.get(object) ?? STILL;
      const wanted = this.#pushed.get(object) ?? STILL;
      const next = ease(speed, wanted);
      if (wanted === STILL && next.x * next.x + next.z * next.z < RESTING * RESTING) {
        this.#speeds.delete(object);
      } else {
        this.#speeds.set(object, next);
        object.carry(next.x, next.z);
      }
      if (moment.solids.length > 0) this.#washOut(object, moment);
    }
    this.#pushed.clear();
  }

  /** Brings back something that is no longer where the Level placed it, and has ended up too near a wall. */
  #washOut(object: MovableObject, moment: Moment): void {
    const { spec, position, rotation } = object.state;
    const [x, , z] = position;
    const [offX, offZ] = [x - spec.x, z - spec.z];
    if (offX * offX + offZ * offZ < RESTING * RESTING || moment.fixed.has(spec.kind)) return;
    if (!isOnGround(spec, position, rotation)) return;
    const room = roomFor(object, moment);
    for (const solid of moment.solids) {
      const nearest = nearestTo(solid, { x, z });
      if (nearest.away < room) object.carry(nearest.x * WASHING_OUT, nearest.z * WASHING_OUT);
    }
  }
}
