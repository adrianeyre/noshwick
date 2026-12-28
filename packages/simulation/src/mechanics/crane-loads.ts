import { roundCorners, Loop, type Spot } from '../path.ts';
import type { ObjectSpec } from '../objects.ts';
import { toTicks } from '../physics.ts';

/** How far from a drop an object may be placed and still be one of its loads, in metres. */
const AT_DROP = 0.05;
/** Seconds in which a crane picks up a load and lifts it to the height at which it travels. */
export const LIFTING = 1.8;
/** How much longer a journey takes than at top speed all the way, because the crane starts and stops gently. */
const GENTLE = 1.5;

interface Place {
  readonly x: number;
  readonly z: number;
}

/** What decides which objects are a crane's loads. It may be unfinished, because the editor asks too. */
interface Settings {
  readonly type: string;
  readonly loads?: readonly string[];
  readonly drops?: readonly Place[];
}

/** The place in a crane's list of drops where it lets an object go, or -1 if it doesn't carry it. */
export function dropOf({ loads = [], drops = [] }: Pick<Settings, 'loads' | 'drops'>, { kind, x, z, raised }: Pick<ObjectSpec, 'kind' | 'x' | 'z' | 'raised'>): number {
  if (raised || !loads.includes(kind)) return -1;
  return drops.findIndex((drop) => Math.abs(drop.x - x) <= AT_DROP && Math.abs(drop.z - z) <= AT_DROP);
}

/** Finds the objects that cranes bring, as places in the list. They are the listed kinds that are placed at a drop. */
export function findLoads(objects: readonly ObjectSpec[], mechanics: readonly Settings[] = []): ReadonlySet<number> {
  const cranes = mechanics.filter(({ type }) => type === 'crane');
  if (cranes.length === 0) return new Set();
  return new Set(objects.flatMap((spec, index) => (cranes.some((crane) => dropOf(crane, spec) >= 0) ? [index] : [])));
}

/** The line that a crane's hook follows. */
export function cranePath({ path, corner }: { readonly path: readonly Spot[]; readonly corner: number }): Loop {
  return new Loop(roundCorners(path, corner, false), false);
}

/** The steps of play at which a crane does each thing with a load. */
export interface Turn {
  readonly start: number;
  /** When the load is up, when it is over its drop, when the crane lets go, and when the hook is back. */
  readonly lifted: number;
  readonly arrived: number;
  readonly released: number;
  readonly back: number;
}

interface Timing {
  readonly first: number;
  readonly speed: number;
  readonly warning: number;
  readonly pause: number;
}

/** Works out when a crane brings each load, from the metres that it has to travel with it. */
export function planTurns({ first, speed, warning, pause }: Timing, distances: readonly number[]): readonly Turn[] {
  let start = toTicks(first);
  return distances.map((distance) => {
    const journey = Math.max(1, toTicks((GENTLE * distance) / speed));
    const lifted = start + toTicks(LIFTING);
    const arrived = lifted + journey;
    const released = arrived + toTicks(warning);
    const turn = { start, lifted, arrived, released, back: released + journey };
    start = turn.back + toTicks(pause);
    return turn;
  });
}
