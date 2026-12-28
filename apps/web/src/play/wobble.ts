import type { Hole, ObjectState } from '@noshwick/simulation';
import { smoothingShare, toLocal } from './view.ts';

// Wobbling is only drawn. Physics alone still decides what falls in (ADR-0002).

/** Radians of the widest wobble, and rocks per second. */
const WIDEST = 0.1;
const RATE = 5;
/** Seconds in which most of a wobble dies away, on the ground and once falling. */
const SETTLING = 0.35;
const FALLING = 0.08;
/** Metres per second at which the hole shakes things fully. */
const FULL_SPEED = 2;

/** How far a point is beyond the sides of a box, along one axis. */
function outside(value: number, side: number): number {
  return Math.max(0, Math.abs(value) - side / 2);
}

/** How far the opening reaches under an object: 0 when it doesn't, up to 1 at half the hole's radius. */
export function overhang(object: ObjectState, hole: Hole): number {
  const [width, height, depth] = object.spec.size;
  const away = Math.hypot(object.position[0] - hole.x, object.position[2] - hole.z);
  if (away > hole.radius + Math.hypot(width, height, depth) / 2) return 0;
  const [x, y, z] = toLocal([hole.x, 0, hole.z], object);
  const gap = Math.hypot(outside(x, width), outside(y, height), outside(z, depth));
  return Math.min(1, Math.max(0, (hole.radius - gap) / (hole.radius / 2)));
}

/**
 * How strongly an object wobbles in the next frame, from 0 to 1. The moving rim sets it off, and it dies
 * away once the hole stops, so an object that is too large to fall in doesn't shake for ever.
 */
export function nextWobble(current: number, object: ObjectState, hole: Hole, holeSpeed: number, seconds: number): number {
  const left = current * Math.exp(-seconds / (object.phase === 'standing' ? SETTLING : FALLING));
  if (object.phase !== 'standing' || holeSpeed === 0) return left < 0.01 ? 0 : left;
  return Math.max(left, overhang(object, hole) * Math.min(1, holeSpeed / FULL_SPEED));
}

/** Radians that an object leans at most, and seconds in which it does, for players who prefer less motion. */
const STILL_LEAN = 0.07;
const LEANING = 0.2;

/**
 * How far over the opening something stands in the next frame, from 0 to 1. Instead of wobbling it then leans towards
 * the hole and holds still, which says the same: the hole reaches under it.
 */
export function nextTilt(current: number, object: ObjectState, hole: Hole, seconds: number): number {
  const wanted = object.phase === 'standing' ? overhang(object, hole) : 0;
  const next = current + (wanted - current) * smoothingShare(seconds, LEANING);
  return wanted === 0 && next < 0.01 ? 0 : next;
}

/** Seconds from one rustle of a hiding place to the next, how long each lasts, and how wide it is beside a full wobble. */
const RUSTLE_EVERY = 3.2;
const RUSTLE = 0.7;
const RUSTLE_SIZE = 0.55;

/** How strongly furniture that hides something shakes, which is a clue that it does. Each piece has its own `turn`. */
export function rustleAt(time: number, turn: number): number {
  const since = (time + turn * 1.13) % RUSTLE_EVERY;
  return since < RUSTLE ? RUSTLE_SIZE * Math.sin((since / RUSTLE) * Math.PI) : 0;
}

/** Large objects lean less, so that their tops don't swing about. */
function steadiness({ spec: { size } }: ObjectState, hole: Hole): number {
  return Math.min(1, (1.5 * hole.radius) / Math.max(...size));
}

/** How far a wobbling object leans away from the hole at a moment, in radians. */
export function lean(wobble: number, object: ObjectState, hole: Hole, time: number): number {
  return wobble * WIDEST * steadiness(object, hole) * Math.sin(time * RATE * 2 * Math.PI);
}

/** The same for an object that holds still, which always leans towards the hole. */
export function stillLean(tilt: number, object: ObjectState, hole: Hole): number {
  return -tilt * STILL_LEAN * steadiness(object, hole);
}
