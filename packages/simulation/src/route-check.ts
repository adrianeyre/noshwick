import { fits } from './fit.ts';
import { Grid, type Marks } from './grid.ts';
import { tierRadius } from './growth.ts';
import type { LevelSpec } from './level.ts';
import { placesOf, turnable } from './mechanics/belts.ts';
import { findHidden } from './mechanics/hiding.ts';
import { massOf } from './objects.ts';
import { isSolid, toSolid } from './obstacles.ts';
import type { LevelProblem } from './problem.ts';
import { roomsOf } from './rooms.ts';
import { nearestTo } from './solid.ts';

/** How near the middle of the hole must get to an object's to swallow it, as a share of the hole's radius. */
const REACH = 0.95;

interface Progress {
  /** The highest Tier that the hole can reach. */
  readonly tier: number;
  /** The gates that it can't open, as places in the list of obstacles. */
  readonly shut: readonly number[];
  /** The Targets that it can't swallow, as places in the list of Targets. */
  readonly missed: readonly number[];
}

/**
 * Follows a player who swallows everything as soon as it can be reached: past walls, through gates once their
 * keys are swallowed, and with Sorting in the right order. What such a player can't do, nobody can.
 */
function findProgress({ width, depth, objects, targets, tierMass, obstacles = [], specialRules = [], mechanics }: LevelSpec): Progress {
  const grid = new Grid(width, depth);
  const solids = new Map(obstacles.flatMap((item, index) => (isSolid(item) ? [[index, toSolid(item)] as const] : [])));
  const isSorted = specialRules.some(({ type }) => type === 'sorting');
  const left = new Set(objects.keys());
  const hidden = findHidden(objects, mechanics);
  const belts = (mechanics ?? []).flatMap((mechanic) => (mechanic.type === 'conveyor' ? [turnable(mechanic)] : []));
  const places = objects.map((spec) => placesOf(belts, spec));
  const isLeft = (kind: string) => [...left].some((index) => objects[index]!.kind === kind);

  let tier = 1;
  let mass = 0;
  let reached: Marks | null = null;
  for (;;) {
    const radius = tierRadius(tier);
    const room = grid.findRoom(radius, [...solids.values()]);
    if (!reached) {
      const start = grid.nearest(room, 0, 0, grid.cell);
      reached = grid.mark(start < 0 ? [] : [start]);
    }
    const parts = grid.findParts(room, reached);
    if (parts.length > 0) reached = grid.mark(...parts);
    const spots = reached;
    const next = isSorted ? targets.find(isLeft) : undefined;
    const taken = [...left].filter((index) => {
      const spec = objects[index]!;
      // Nothing comes out from under furniture that is still there.
      if (left.has(hidden.get(index) ?? -1)) return false;
      if (!fits(spec, radius) || (isSorted && spec.kind !== next && targets.includes(spec.kind))) return false;
      return places[index]!.every((way) => way.some(([x, z]) => grid.nearest(spots, x, z, radius * REACH) >= 0));
    });
    if (taken.length === 0) break;
    for (const index of taken) {
      left.delete(index);
      const { kind } = objects[index]!;
      mass += massOf(objects[index]!);
      obstacles.forEach((item, place) => {
        if (item.type === 'gate' && item.key === kind) solids.delete(place);
      });
    }
    // A billionth of leeway, because adding the same masses in another order rounds differently.
    while (tier <= tierMass.length && mass >= tierMass[tier - 1]! * (1 - 1e-9)) {
      mass -= tierMass[tier - 1]!;
      tier += 1;
    }
  }
  return {
    tier,
    shut: [...solids.keys()].filter((index) => obstacles[index]!.type === 'gate'),
    missed: targets.flatMap((kind, index) => (isLeft(kind) ? [index] : [])),
  };
}

/**
 * Lists the ways in which walls, gates and the order of Targets could leave a player stuck, or nothing if there are
 * none. It takes for granted that there is enough mass, which findMassProblems checks. Objects are judged by where
 * they start, or by where a belt takes them whichever way it is switched, so only the Bot can tell what happens once anything else moves them.
 */
export function findRouteProblems(level: LevelSpec): LevelProblem[] {
  const { obstacles = [], specialRules = [], tierMass, targets } = level;
  const hasSolids = obstacles.some(isSolid);
  if (!hasSolids && !specialRules.some(({ type }) => type === 'sorting')) return [];

  const atStart = obstacles.flatMap((item, index) =>
    isSolid(item) && nearestTo(toSolid(item), { x: 0, z: 0 }).away < tierRadius(1) ? [{ path: ['obstacles', index], message: 'stands where the hole starts, in the middle of the Level' }] : [],
  );
  if (atStart.length > 0) return atStart;

  const problems: LevelProblem[] = [];
  if (hasSolids) {
    roomsOf(level).tiers.forEach(({ traps, hasRoom }, index) => {
      const tier = index + 1;
      const path = tier === 1 ? ['obstacles'] : ['tierMass', tier - 2];
      if (!hasRoom) problems.push({ path, message: `the walls leave no room anywhere for the hole at Tier ${tier}` });
      for (const { x, z } of traps) {
        problems.push({ path, spot: { x, z }, message: `the hole could be trapped near ${x.toFixed(1)}, ${z.toFixed(1)}: at Tier ${tier}, every way out from there is too narrow` });
      }
    });
  }

  const { tier, shut, missed } = findProgress(level);
  for (const index of shut) {
    const gate = obstacles[index]!;
    if (gate.type === 'gate') problems.push({ path: ['obstacles', index, 'key'], message: `no "${gate.key}" can be swallowed while this gate is shut, so it could never be opened` });
  }
  // A gate that stays shut explains whatever is behind it.
  if (shut.length > 0) return problems;
  if (tier <= tierMass.length) {
    problems.push({ path: ['tierMass', tier - 1], message: `Tier ${tier + 1} can't be reached: walls or the order of the Targets keep the hole from enough mass` });
  }
  for (const index of missed) {
    problems.push({ path: ['targets', index], message: `Target "${targets[index]}" can't be swallowed: walls or the order of the Targets keep the hole from it` });
  }
  return problems;
}
