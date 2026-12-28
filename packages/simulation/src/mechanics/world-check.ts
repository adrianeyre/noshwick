import { findSharpBends } from './conveyor-check.ts';
import type { MechanicSettings } from './index.ts';
import { waveSeconds } from './waves.ts';

interface Problem {
  /** From the Level itself. */
  readonly path: (string | number)[];
  readonly message: string;
}

/** Finds ice and currents that aren't in the Level, waves that never rest, and more of either than can be told apart. */
export function findGroundProblems(mechanics: readonly MechanicSettings[], { width, depth }: { readonly width: number; readonly depth: number }): Problem[] {
  const problems: Problem[] = [];
  const seen = new Set<string>();
  const isOutside = (x: number, z: number) => Math.abs(x) > width / 2 || Math.abs(z) > depth / 2;
  mechanics.forEach((mechanic, index) => {
    const { type } = mechanic;
    if (type !== 'ice' && type !== 'current' && type !== 'waves' && type !== 'haunt') return;
    const problem = (path: (string | number)[], message: string) => problems.push({ path: ['mechanics', index, ...path], message });
    if (seen.has(type)) {
      problem([], `"${type}" is listed twice`);
      return;
    }
    seen.add(type);
    if (type === 'ice') {
      mechanic.ice.forEach(({ x, z }, place) => {
        if (isOutside(x, z)) problem(['ice', place], 'has its middle outside the Level');
      });
    }
    if (type === 'current') {
      mechanic.streams.forEach(({ path, corner, closed, width: across }, place) => {
        if (closed && path.length < 3) problem(['streams', place, 'path'], 'needs at least 3 points to go round');
        path.forEach(([x, z], point) => {
          if (isOutside(x, z)) problem(['streams', place, 'path', point], 'is outside the Level');
        });
        for (const point of findSharpBends(path, corner, closed, across)) {
          problem(['streams', place, 'path', point], `turns too sharply for a stream ${across} m wide: give it a larger corner, and more room to the points beside it`);
        }
      });
    }
    if (type === 'waves') {
      const { shore, reach, every, warning } = mechanic;
      if (reach <= shore) problem(['reach'], `must be more than the ${shore} m to the shore`);
      else if (reach > depth) problem(['reach'], `must be at most ${depth}, which is how deep the Level is`);
      else if (waveSeconds(mechanic) + warning > every) problem(['every'], `must be at least ${(waveSeconds(mechanic) + warning).toFixed(1)}, so that each wave is back before the next is announced`);
    }
  });
  return problems;
}
