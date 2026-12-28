import type { ObjectState, SimulationState } from './simulation.ts';

/** How many Targets Radar points to at once. */
const MOST = 3;

/** The nearest Targets that are left, nearest first. With Sorting, only those whose turn it is. */
export function findRadarTargets({ hole, objects, targets, next }: SimulationState): readonly ObjectState[] {
  const awayFrom = ({ position: [x, , z] }: ObjectState) => (x - hole.x) * (x - hole.x) + (z - hole.z) * (z - hole.z);
  return objects
    .filter(({ phase, spec: { kind, pickup } }) => phase === 'standing' && !pickup && (next === null ? targets.some((target) => target.kind === kind) : kind === next))
    .toSorted((a, b) => awayFrom(a) - awayFrom(b))
    .slice(0, MOST);
}
