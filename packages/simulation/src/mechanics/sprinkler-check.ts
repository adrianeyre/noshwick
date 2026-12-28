import type { MechanicSettings } from './index.ts';
import { GURGLE } from './sprinkler.ts';

interface Problem {
  /** From the Level's list of Mechanics. */
  readonly path: (string | number)[];
  readonly message: string;
}

/** Every kind of object that sprays water, and so stays where it is in other sprinklers' water. */
export function sprinklersOf(mechanics: readonly MechanicSettings[] = []): ReadonlySet<string> {
  return new Set(mechanics.flatMap((mechanic) => (mechanic.type === 'sprinkler' ? mechanic.kinds : [])));
}

/** Finds kinds that would follow two patterns at once, and water that comes back without a warning. */
export function findSprinklerProblems(mechanics: readonly MechanicSettings[]): Problem[] {
  const seen = new Set<string>();
  return mechanics.flatMap((mechanic, index) => {
    if (mechanic.type !== 'sprinkler') return [];
    const problems: Problem[] = [];
    if (mechanic.off > 0 && mechanic.off < GURGLE) problems.push({ path: [index, 'off'], message: `must be 0 or at least ${GURGLE}, to leave time for the warning` });
    mechanic.kinds.forEach((kind, place) => {
      if (seen.has(kind)) problems.push({ path: [index, 'kinds', place], message: `"${kind}" is already a sprinkler` });
      seen.add(kind);
    });
    return problems;
  });
}
