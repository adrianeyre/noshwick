import type { ObjectSpec } from '../objects.ts';
import { coversOf, placeUnder } from './hiding.ts';
import type { MechanicSettings } from './index.ts';

interface Problem {
  readonly path: (string | number)[];
  readonly message: string;
}

/** Finds hiding places that would give away what they hide. `objects` are in the order of the placements. */
export function findHideProblems(mechanics: readonly MechanicSettings[], objects: readonly (ObjectSpec | undefined)[]): Problem[] {
  const index = mechanics.findIndex(({ type }) => type === 'hide');
  if (index < 0) return [];
  const problems: Problem[] = [];
  if (mechanics.findLastIndex(({ type }) => type === 'hide') !== index) {
    problems.push({ path: ['mechanics', index], message: '"hide" is listed twice' });
  }
  const kinds = coversOf(mechanics);
  const covers = objects.filter((spec) => spec !== undefined).filter(({ kind }) => kinds.has(kind));
  objects.forEach((spec, place) => {
    if (!spec || kinds.has(spec.kind)) return;
    const problem = (message: string) => problems.push({ path: ['layout', 'placements', place], message });
    for (const cover of covers) {
      const where = placeUnder(spec, cover);
      if (where === 'clear') continue;
      if (cover.turn === 'random' && cover.shape === 'box') problem(`the "${spec.kind}" can't hide under a "${cover.kind}" that is turned at random`);
      else if (where === 'partly') problem(`the "${spec.kind}" sticks out from under the "${cover.kind}", so it isn't hidden`);
      else if (heightOf(spec) > heightOf(cover)) problem(`the "${spec.kind}" is taller than the "${cover.kind}" that it hides under`);
    }
  });
  return problems;
}

const heightOf = ({ size, onItsSide }: ObjectSpec) => (onItsSide ? size[0] : size[1]);
