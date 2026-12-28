import { MOST_TIERS, tierRadius } from './growth.ts';
import type { MechanicSettings } from './mechanics/index.ts';
import type { ObjectSpec, Placement } from './objects.ts';
import type { Obstacle } from './obstacles.ts';
import { GIANT_SCALE, type PowerUp } from './power-ups.ts';
import type { SpecialRule } from './special-rules.ts';

/** What the simulation needs to play a Level. */
export interface LevelSpec {
  /** Metres from edge to edge along x and z. The middle is at 0, 0. */
  readonly width: number;
  readonly depth: number;
  /** Seconds. */
  readonly timeLimit: number;
  readonly objects: readonly ObjectSpec[];
  /** Kinds of object to swallow. Every object of these kinds is a Target. */
  readonly targets: readonly string[];
  /** Mass that fills the growth meter at each Tier but the last, so five values make six Tiers. */
  readonly tierMass: readonly number[];
  /** Mechanics that are switched on, in the order they act. None unless given. */
  readonly mechanics?: readonly MechanicSettings[];
  readonly obstacles?: readonly Obstacle[];
  readonly powerUps?: readonly PowerUp[];
  readonly specialRules?: readonly SpecialRule[];
}

/** The widest that the hole can ever be, across, in metres. */
export function widestHole({ tierMass, powerUps = [] }: Pick<LevelSpec, 'tierMass'> & { readonly powerUps?: readonly { readonly type: string }[] }): number {
  return 2 * tierRadius(tierMass.length + 1) * (powerUps.some(({ type }) => type === 'giant') ? GIANT_SCALE : 1);
}

/**
 * A Level as the Bot plays it. Power-ups are left out, and not only ignored, because the Bot could swallow one on its
 * way to something else, and a Level must be beatable without them.
 */
export function withoutPowerUps(level: LevelSpec): LevelSpec {
  return level.powerUps && level.powerUps.length > 0 ? { ...level, powerUps: [] } : level;
}

/**
 * How far inside the edge objects are kept. The hole is round and stays within the edge, so it can't
 * reach right into a corner. This far in, even the widest hole can get beneath anything.
 */
export function objectMargin({ tierMass }: Pick<LevelSpec, 'tierMass'>): number {
  return (1 - Math.SQRT1_2) * tierRadius(tierMass.length + 1);
}

function check(valid: boolean, problem: string): void {
  if (!valid) throw new RangeError(problem);
}

/** Rejects a Level that the simulation can't play. */
export function checkLevel(level: LevelSpec): void {
  const { width, depth, timeLimit, objects, targets, tierMass } = level;
  check(tierMass.length < MOST_TIERS, `A Level has at most ${MOST_TIERS} Tiers, not ${tierMass.length + 1}`);
  check(tierMass.every((mass) => mass > 0), 'Every Tier must need some mass');
  const widest = widestHole(level);
  check(width > widest && depth > widest, `The Level must be wider than its widest hole, ${widest.toFixed(1)} m`);
  check(timeLimit >= 1 && timeLimit < Infinity, `The time limit must be at least a second, not ${timeLimit}`);
  check(targets.length > 0, 'A Level needs at least one Target');
  check(new Set(targets).size === targets.length, 'Each kind of Target must be listed once');
  for (const target of targets) {
    check(objects.some(({ kind }) => kind === target), `No object is a "${target}", so that Target can't be swallowed`);
  }
  for (const { kind, size } of objects) check(size.every((side) => side > 0), `A "${kind}" has a side of no length`);
}

/** Rejects an object that starts beyond the walls that keep objects within reach of the hole. */
export function checkPlacement(level: LevelSpec, { kind, x, z, raised = 0 }: ObjectSpec, { halfExtents }: Placement): void {
  const margin = objectMargin(level);
  const inside =
    Math.abs(x) + halfExtents[0] <= level.width / 2 - margin && Math.abs(z) + halfExtents[2] <= level.depth / 2 - margin;
  check(inside, `A "${kind}" at ${x}, ${z} is less than ${margin.toFixed(2)} m from the edge of the Level`);
  check(raised >= 0, `A "${kind}" at ${x}, ${z} starts below the ground`);
}
