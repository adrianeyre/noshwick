import type { ObjectState } from '@noshwick/simulation';

// Like wobbling, the bounce of a running animal is only drawn. Physics slides it along the ground (ADR-0002).

/** Metres per second at which an animal bounces fully. */
const FULL_SPEED = 1.5;
/** Seconds in which it starts or stops bouncing. */
const CHANGE = 0.1;
/** The height of a bounce, as a share of the animal's own height, and how far it rocks forwards and back, in radians. */
const HEIGHT = 0.08;
const ROCK = 0.07;
/** Bounces per second of an animal that is a metre tall. Larger ones bounce more slowly. */
const RATE = 3.6;

/** How strongly an animal bounces in the next frame, from 0 when it stands to 1 when it runs. */
export function nextBounce(current: number, { phase, position, previous }: ObjectState, seconds: number): number {
  const speed = Math.hypot(position[0] - previous.position[0], position[2] - previous.position[2]) * 60;
  const wanted = phase === 'standing' ? Math.min(1, speed / FULL_SPEED) : 0;
  const next = current + (wanted - current) * (1 - Math.exp(-seconds / CHANGE));
  return next < 0.01 && wanted === 0 ? 0 : next;
}

/** How high above the ground a running animal is, in metres, and how far it leans forward, in radians. */
export function bouncePose(bounce: number, tall: number, time: number): { readonly up: number; readonly rock: number } {
  const turn = (time * RATE * Math.PI) / Math.sqrt(tall);
  return { up: bounce * tall * HEIGHT * Math.abs(Math.sin(turn)), rock: bounce * ROCK * Math.sin(2 * turn) };
}
