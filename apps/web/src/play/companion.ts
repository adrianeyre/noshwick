import type { Hole, ObjectState, SimulationState } from '@noshwick/simulation';
import type { Gesture } from '../avatar/motions.ts';
import { CAMERA_ANGLE, smoothingShare, viewScale } from './view.ts';

// The Avatar beside the hole is only drawn. It reads the state of play and never changes it (ADR-0001).

const radians = (degrees: number) => (degrees * Math.PI) / 180;
const LOOK_DOWN = radians(CAMERA_ANGLE);

/** The Avatar's size at the first Tier, as a share of its own. It stays the same size on the screen as the hole grows. */
const SIZE = 0.74;
/** How much larger it is on a phone held upright, where everything else is small. */
const UPRIGHT = 1.3;
/** Degrees that it leans back, to show its face to a camera that looks down on it. */
export const LEAN_BACK = 26;
/** Its height with a hat, its width with its arms out, and how high it floats, all before SIZE. */
const TALL = 1.75;
const WIDE = 1.15;
const FLOAT = 0.16;
/** Clear ground between it and the rim. */
const GAP = 0.34;

/** Places around the rim that it chooses from, in degrees from the right to the left past the back. In front of the hole it would hide it. */
export const PLACES = [0, 22, 45, 68, 90, 112, 135, 158, 180] as const;
/** Seconds between choices, and how much better another place must be. */
const RETHINK = 0.15;
const RELUCTANCE = 0.3;
const FOLLOW_SECONDS = 0.13;
const TURN_SECONDS = 0.28;
const FADE_SECONDS = 0.15;
/** How solid it is while it can't avoid covering a Target. */
const FADED = 0.25;
/** The share of a Target that may be covered before it fades. */
const TOLERATED = 0.12;

/** A box on the plane that the camera faces. x is to the right and y is down, in metres. */
export interface Box {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

interface Place {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** How far down the screen a point is. */
const across = (y: number, z: number) => z * Math.sin(LOOK_DOWN) - y * Math.cos(LOOK_DOWN);

/** The part of the screen that the Avatar covers. */
export function avatarBox({ x, y, z }: Place, scale: number): Box {
  const lean = radians(LEAN_BACK);
  const feet = across(y, z);
  const half = (WIDE * scale) / 2;
  return { left: x - half, right: x + half, top: feet + across(TALL * scale * Math.cos(lean), -TALL * scale * Math.sin(lean)), bottom: feet };
}

function objectBox({ position: [x, y, z], spec: { size: [width, height, depth] } }: ObjectState): Box {
  const flat = Math.max(width, depth) / 2;
  const [middle, reach] = [across(y, z), (height / 2) * Math.cos(LOOK_DOWN) + flat * Math.sin(LOOK_DOWN)];
  return { left: x - flat, right: x + flat, top: middle - reach, bottom: middle + reach };
}

/** The share of one box that another covers. */
export function covered(box: Box, by: Box): number {
  const width = Math.min(box.right, by.right) - Math.max(box.left, by.left);
  const height = Math.min(box.bottom, by.bottom) - Math.max(box.top, by.top);
  return width <= 0 || height <= 0 ? 0 : (width * height) / ((box.right - box.left) * (box.bottom - box.top));
}

/** How large the Avatar is drawn beside a hole. */
export function avatarScale(radius: number, aspect: number): number {
  return SIZE * viewScale(radius) * (aspect < 1 ? UPRIGHT : 1);
}

/** Metres from the middle of the hole to the Avatar, far enough that no part of it is over the opening. */
export function reachOf(radius: number, scale: number): number {
  return radius + (WIDE / 2 + GAP) * scale;
}

/** Where the Avatar is for a place around the rim. */
export function placeAt(hole: Hole, degrees: number, scale: number): Place {
  const reach = reachOf(hole.radius, scale);
  return { x: hole.x + Math.cos(radians(degrees)) * reach, y: FLOAT * scale, z: hole.z - Math.sin(radians(degrees)) * reach };
}

/** Objects near enough to matter, which is a few at most. */
function nearby({ objects, hole }: SimulationState, scale: number): ObjectState[] {
  const reach = reachOf(hole.radius, scale) + TALL * scale * 1.5;
  return objects.filter(({ phase, isHidden, isCarried, position: [x, , z], spec: { size } }) => {
    const room = reach + Math.max(...size);
    return phase === 'standing' && !isHidden && !isCarried && Math.abs(x - hole.x) < room && Math.abs(z - hole.z) < room;
  });
}

/** How high the Avatar must float to clear whatever stands where it is. */
function clearance(objects: readonly ObjectState[], { x, z }: Place, scale: number): number {
  const half = WIDE * scale * 0.3;
  let height = 0;
  for (const { position, spec: { size } } of objects) {
    const flat = Math.max(size[0], size[2]) / 2;
    if (Math.abs(position[0] - x) < flat + half && Math.abs(position[2] - z) < flat + half) height = Math.max(height, position[1] + size[1] / 2);
  }
  return height;
}

/** How bad a place is: what the Avatar would hide there, above all Targets, and what it would have to float over. */
function costOf(objects: readonly ObjectState[], isTarget: (kind: string) => boolean, place: Place, scale: number): { cost: number; hidden: number } {
  let [cost, hidden] = [0, 0];
  const height = clearance(objects, place, scale);
  const box = avatarBox({ ...place, y: place.y + Math.min(height, scale) }, scale);
  for (const object of objects) {
    // Whatever stands nearer to the camera hides the Avatar instead.
    if (object.position[2] > place.z) {
      cost += covered(box, objectBox(object)) * 0.8;
      continue;
    }
    const share = covered(objectBox(object), box);
    const target = isTarget(object.spec.kind);
    if (target) hidden = Math.max(hidden, share);
    cost += share * (target ? 3 : 0.6);
  }
  return { cost: cost + (height / scale) * 0.8, hidden };
}

export interface CompanionPose extends Place {
  readonly scale: number;
  /** From 0 to 1. */
  readonly solidity: number;
  /** Metres per second, for it to lean into. */
  readonly speed: { readonly x: number; readonly z: number };
  /** Degrees around the rim. */
  readonly turn: number;
}

/** Follows the hole, just outside its rim, and keeps out of the way of what the player needs to see. */
export class CompanionPath {
  readonly #isTarget: (kind: string) => boolean;
  #wanted = 158;
  #turn = 158;
  #lift = 0;
  #solidity = 1;
  #sinceChoice = Infinity;
  #hides = false;
  #at: { x: number; z: number } | null = null;

  constructor(targets: readonly string[]) {
    const kinds = new Set(targets);
    this.#isTarget = (kind) => kinds.has(kind);
  }

  /** `hole` is where it is drawn in this frame, which is between two steps. */
  advance(state: SimulationState, hole: Hole, seconds: number, aspect: number): CompanionPose {
    const scale = avatarScale(hole.radius, aspect);
    this.#sinceChoice += seconds;
    const objects = nearby(state, scale);
    if (this.#sinceChoice >= RETHINK) {
      this.#sinceChoice = 0;
      this.#choose(objects, hole, scale);
    }
    const isFirst = this.#at === null;
    const settle = (from: number, to: number, time: number) => (isFirst ? to : from + (to - from) * smoothingShare(seconds, time));
    this.#turn = settle(this.#turn, this.#wanted, TURN_SECONDS);

    // Follows a little behind, but never so far that the hole slips under it, and never round to the front.
    const aim = placeAt(hole, this.#turn, scale);
    const last = this.#at ?? aim;
    let x = settle(last.x, aim.x, FOLLOW_SECONDS);
    const z = Math.min(settle(last.z, aim.z, FOLLOW_SECONDS), hole.z);
    const reach = reachOf(hole.radius, scale);
    const away = Math.hypot(x - hole.x, z - hole.z);
    let far = z;
    if (away < reach) {
      const out = away < 1e-6 ? { x: Math.cos(radians(this.#turn)), z: -Math.sin(radians(this.#turn)) } : { x: (x - hole.x) / away, z: (z - hole.z) / away };
      x = hole.x + out.x * reach;
      far = hole.z + out.z * reach;
    }
    const speed = isFirst || seconds === 0 ? { x: 0, z: 0 } : { x: (x - last.x) / seconds, z: (far - last.z) / seconds };
    this.#at = { x, z: far };
    this.#lift = settle(this.#lift, Math.min(clearance(objects, { x, y: 0, z: far }, scale), scale), TURN_SECONDS);
    this.#solidity = settle(this.#solidity, this.#hides ? FADED : 1, FADE_SECONDS);
    return { x, y: aim.y + this.#lift, z: far, scale, solidity: this.#solidity, speed, turn: this.#turn };
  }

  #choose(objects: readonly ObjectState[], hole: Hole, scale: number): void {
    const judge = (degrees: number) => costOf(objects, this.#isTarget, placeAt(hole, degrees, scale), scale);
    const costs = PLACES.map((degrees) => {
      // Beside the hole is better than behind it, where the player is often about to go.
      const taste = 0.25 * Math.sin(radians(degrees));
      return judge(degrees).cost + taste + (degrees === this.#wanted ? -RELUCTANCE : 0);
    });
    this.#wanted = PLACES[costs.indexOf(Math.min(...costs))]!;
    this.#hides = judge(this.#turn).hidden > TOLERATED;
  }
}

export interface Reaction {
  readonly gesture: Gesture;
  /** Whether it goes on until something else happens. */
  readonly held: boolean;
  /** Seconds, instead of the gesture's own length. */
  readonly length?: number;
}

/** What the Avatar does about whatever happened between two moments of play, if anything. */
export function reactionTo(before: SimulationState, after: SimulationState): Reaction | null {
  if (after.result !== before.result) {
    if (after.result === 'cleared') return { gesture: 'celebrate', held: true };
    if (after.result === 'failed') return { gesture: 'disappointed', held: true };
  }
  if ((after.endless?.wave ?? 1) > (before.endless?.wave ?? 1)) return { gesture: 'celebrate', held: false, length: 1.6 };
  if (after.shrinkLeft > 0 && before.shrinkLeft === 0) return { gesture: 'surprised', held: false };
  if (after.tier > before.tier) return { gesture: 'celebrate', held: false, length: 1.6 };
  if (after.combo.multiplier > before.combo.multiplier) return { gesture: 'happy', held: false };
  return null;
}
