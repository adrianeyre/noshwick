import type { MechanicSettings } from './index.ts';

interface Problem {
  /** From the Level's list of Mechanics. */
  readonly path: (string | number)[];
  readonly message: string;
}

/** Finds kinds that would heat up at two different times at once. */
export function findHeatProblems(mechanics: readonly MechanicSettings[]): Problem[] {
  const heated = new Set<string>();
  return mechanics.flatMap((mechanic, index) => {
    if (mechanic.type !== 'heat') return [];
    return mechanic.kinds.flatMap((kind, place) => {
      if (heated.has(kind)) return [{ path: [index, 'kinds', place], message: `"${kind}" already heats up` }];
      heated.add(kind);
      return [];
    });
  });
}
