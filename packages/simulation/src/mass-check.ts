import { fits } from './fit.ts';
import { tierRadius } from './growth.ts';
import type { LevelSpec } from './level.ts';
import { findHidden } from './mechanics/hiding.ts';
import { massOf, type ObjectSpec } from './objects.ts';
import type { LevelProblem } from './problem.ts';

/** The mass that decides whether a player can leave a Tier. */
export interface TierMass {
  /** From 1. */
  readonly tier: number;
  /** All the mass needed to reach the next Tier from the start of the Level. */
  readonly needed: number;
  /** The mass of every object that fits at this Tier, and so at some point up to the end of it. */
  readonly available: number;
  readonly enough: boolean;
}

/** Whether an object can be swallowed by a hole of this radius. Something hidden can't until the furniture above it can. */
function isWithinReach(objects: readonly ObjectSpec[], hidden: ReadonlyMap<number, number>, index: number, radius: number): boolean {
  const cover = hidden.get(index);
  return fits(objects[index]!, radius) && (cover === undefined || fits(objects[cover]!, radius));
}

/**
 * Compares the mass needed and available at each Tier but the last, which there is no need to leave. `hidden` is what
 * findHidden returns.
 */
export function measureTiers(objects: readonly ObjectSpec[], tierMass: readonly number[], hidden: ReadonlyMap<number, number> = new Map()): TierMass[] {
  let needed = 0;
  return tierMass.map((mass, index) => {
    const tier = index + 1;
    needed += mass;
    const available = objects.filter((_, place) => isWithinReach(objects, hidden, place, tierRadius(tier))).reduce((total, spec) => total + massOf(spec), 0);
    // A billionth of leeway, because adding the same masses in another order rounds differently.
    return { tier, needed, available, enough: available >= needed * (1 - 1e-9) };
  });
}

/**
 * Lists the ways in which a player could be left with too little to swallow, or nothing if there are none.
 * Whatever fits at a Tier also fits at every later one, so it is enough to compare, for each Tier, all the
 * mass that fits with all the mass needed to leave it.
 */
export function findMassProblems({ objects, targets, tierMass, mechanics }: LevelSpec): LevelProblem[] {
  const hidden = findHidden(objects, mechanics);
  const problems: LevelProblem[] = measureTiers(objects, tierMass, hidden)
    .filter(({ enough }) => !enough)
    .map(({ tier, needed, available }) => ({
      path: ['tierMass', tier - 1],
      message: `Tier ${tier + 1} can't be reached: it needs ${needed.toFixed(2)} of mass in all, but the objects that fit at Tier ${tier} have only ${available.toFixed(2)}`,
    }));

  const last = tierMass.length + 1;
  targets.forEach((target, index) => {
    if (!objects.some((spec, place) => spec.kind === target && !isWithinReach(objects, hidden, place, tierRadius(last)))) return;
    problems.push({
      path: ['targets', index],
      message: `Target "${target}" can't be swallowed: it, or what it hides under, is too large for the hole at Tier ${last}, the highest in the Level`,
    });
  });
  return problems;
}
