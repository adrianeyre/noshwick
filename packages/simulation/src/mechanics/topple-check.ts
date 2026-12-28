import type { ObjectSpec } from '../objects.ts';
import type { MechanicSettings } from './index.ts';
import { restsOn } from './stacks.ts';

/** The most objects that physics can move at once on a phone. In a Level that topples, they could all be awake together. */
export const MOST_AWAKE = 300;

interface Problem {
  readonly path: (string | number)[];
  readonly message: string;
}

/** Finds stacks that couldn't stand, or that would be too much for a phone. `objects` are in the order of the placements. */
export function findToppleProblems(mechanics: readonly MechanicSettings[], objects: readonly (ObjectSpec | undefined)[]): Problem[] {
  const index = mechanics.findIndex(({ type }) => type === 'topple');
  if (index < 0) return [];
  const problems: Problem[] = [];
  if (mechanics.findLastIndex(({ type }) => type === 'topple') !== index) {
    problems.push({ path: ['mechanics', index], message: '"topple" is listed twice' });
  }
  if (objects.length > MOST_AWAKE) {
    problems.push({ path: ['layout', 'placements'], message: `has ${objects.length} objects, but a Level that topples can have at most ${MOST_AWAKE}, because they could all move at once` });
  }
  objects.forEach((spec, place) => {
    if (!spec?.raised || objects.some((other) => other && restsOn(spec, other))) return;
    problems.push({
      path: ['layout', 'placements', place, 'raised'],
      message: `nothing holds up the "${spec.kind}": it must start on the flat top of another object, whose turn isn't random`,
    });
  });
  return problems;
}
