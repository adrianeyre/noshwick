import type { MechanicSettings } from './index.ts';
import { isWater } from './tide.ts';

interface Problem {
  /** From the Level itself. */
  readonly path: (string | number)[];
  readonly message: string;
}

interface Placed {
  /** Its place in the layout. */
  readonly index: number;
  readonly kind: string;
  readonly x: number;
  readonly z: number;
  readonly halfX: number;
  readonly halfZ: number;
  readonly raised: number;
}

/** Metres by which something may hang over the bank, which can't be seen. */
const SLACK = 0.02;

/** Finds water that can't be seen, a tide that turns without a warning, and what stands half in the water. */
export function findTideProblems(mechanics: readonly MechanicSettings[], { width, depth, placements }: { readonly width: number; readonly depth: number; readonly placements: readonly Placed[] }): Problem[] {
  const problems: Problem[] = [];
  let hasTide = false;
  mechanics.forEach((mechanic, index) => {
    if (mechanic.type !== 'tide') return;
    const problem = (path: (string | number)[], message: string) => problems.push({ path: ['mechanics', index, ...path], message });
    if (hasTide) {
      problem([], 'a Level can have only one tide');
      return;
    }
    hasTide = true;
    const { water, runs, warning } = mechanic;
    if (warning >= runs) problem(['warning'], `must be less than the ${runs} seconds for which the tide runs`);
    water.forEach((pool, place) => {
      if (Math.abs(pool.x) - pool.width / 2 >= width / 2 || Math.abs(pool.z) - pool.depth / 2 >= depth / 2) problem(['water', place], 'is outside the Level');
    });

    for (const { index: place, kind, x, z, halfX, halfZ, raised } of placements) {
      const [reachX, reachZ] = [halfX - SLACK, halfZ - SLACK];
      const spots = [-1, 0, 1].flatMap((across) => [-1, 0, 1].map((along) => isWater(water, x + across * reachX, z + along * reachZ)));
      if (!spots.includes(true)) continue;
      if (spots.includes(false)) problems.push({ path: ['layout', 'placements', place], message: `the "${kind}" is partly in the water and partly on the dock` });
      else if (raised > 0) problems.push({ path: ['layout', 'placements', place, 'raised'], message: `must be 0, because the "${kind}" is afloat` });
    }
  });
  return problems;
}
