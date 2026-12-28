import { linesCross, Loop, roundCorners, type Spot } from '../path.ts';
import type { MechanicSettings } from './index.ts';
import { JOINING_DISTANCE } from './traffic.ts';

interface Layout {
  readonly width: number;
  readonly depth: number;
  readonly placements: readonly { readonly kind: string; readonly x: number; readonly z: number }[];
}

interface Problem {
  /** From the Level's list of Mechanics. */
  readonly path: (string | number)[];
  readonly message: string;
}

/** Finds traffic that could never move, or that would jam where two routes cross. */
export function findTrafficProblems(mechanics: readonly MechanicSettings[], layout: Layout, objects: Readonly<Record<string, unknown>>): Problem[] {
  const problems: Problem[] = [];
  const earlier: { index: number; points: readonly Spot[] }[] = [];
  mechanics.forEach((mechanic, index) => {
    if (mechanic.type !== 'traffic') return;
    const { route, corner, vehicles } = mechanic;
    route.forEach(([x, z], place) => {
      if (Math.abs(x) > layout.width / 2 || Math.abs(z) > layout.depth / 2) {
        problems.push({ path: [index, 'route', place], message: 'is outside the Level' });
      }
    });
    vehicles.forEach((kind, place) => {
      if (!Object.hasOwn(objects, kind)) problems.push({ path: [index, 'vehicles', place], message: `"${kind}" is not one of this Level's objects` });
    });

    const loop = new Loop(roundCorners(route, corner, true));
    const drives = ({ kind, x, z }: Layout['placements'][number]) => vehicles.includes(kind) && loop.nearest([x, z]).away <= JOINING_DISTANCE;
    if (!layout.placements.some(drives)) {
      problems.push({ path: [index, 'route'], message: `has no vehicle placed within ${JOINING_DISTANCE} m of it, so nothing would drive` });
    }

    const { points } = loop;
    const crosses = (others: readonly Spot[]) =>
      points.some((from, here) =>
        others.some((start, there) => linesCross(from, points[(here + 1) % points.length]!, start, others[(there + 1) % others.length]!)),
      );
    if (crosses(points)) problems.push({ path: [index, 'route'], message: 'crosses itself, where vehicles would jam' });
    for (const other of earlier) {
      if (crosses(other.points)) problems.push({ path: [index, 'route'], message: `crosses the route of mechanics[${other.index}], where vehicles would jam` });
    }
    earlier.push({ index, points });
  });
  return problems;
}
