import { fits } from './fit.ts';
import type { Moment } from './mechanics/mechanic.ts';
import { boundingRadius, type ObjectSpec } from './objects.ts';
import { crossesSolid } from './solid.ts';

/** How far beyond the rim a Magnet reaches: some metres, and a share of the hole's radius. */
const REACH = 2;
const REACH_SHARE = 1.5;
/** The fastest that it pulls, in metres per second for each square root of a metre of the hole's radius. */
const SPEED = 3.5;
/** An object that reaches further than this from its middle is as big as a building, and stays where it is. */
const ROOTED = 2.5;

/**
 * Pulls whatever is near the hole towards it. It only slides objects along the ground, so physics still decides what
 * fits (ADR-0002), and one that is too large stops at the rim, where it doesn't cover the hole. It leaves alone
 * whatever would do harm: bombs, and Targets that are out of turn.
 */
export function pullToHole({ hole, objects, solids }: Moment, isWanted: (spec: ObjectSpec) => boolean): void {
  const reach = REACH + REACH_SHARE * hole.radius;
  const speed = SPEED * Math.sqrt(hole.radius);
  for (const object of objects) {
    const { spec, position: [x, , z] } = object.state;
    const size = boundingRadius(spec);
    if (spec.pickup?.type === 'bomb' || size > ROOTED || !isWanted(spec)) continue;
    const dx = hole.x - x;
    const dz = hole.z - z;
    const away = Math.sqrt(dx * dx + dz * dz);
    const gap = away - hole.radius;
    if (gap - size > reach || away < 0.05) continue;
    if (gap < size && !fits(spec, hole.radius)) continue;
    if (solids.some((solid) => crossesSolid(solid, { x, z }, hole))) continue;
    // Slower near the middle, or it would shake from side to side.
    const pace = Math.min(speed, away * 4);
    object.carry((dx / away) * pace, (dz / away) * pace);
  }
}
