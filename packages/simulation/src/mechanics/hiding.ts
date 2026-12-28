import type { ObjectSpec } from '../objects.ts';
import { nearestTo, overlapsSolid } from '../solid.ts';
import { footprint } from './stacks.ts';

/** How far something may stick out from under furniture and still count as beneath it, in metres. */
const SLACK = 0.01;

const distance = (x: number, z: number) => Math.sqrt(x * x + z * z);

/** Whether nothing of an object sticks out from under furniture that stands over it. */
function isWithin(item: ObjectSpec, cover: ObjectSpec): boolean {
  const above = footprint(cover);
  const below = footprint(item);
  const isRound = item.turn === 'random' || (item.shape !== 'box' && !item.onItsSide);
  // One that is turned at random is judged by the furthest that it could reach.
  const reach = !isRound ? 0 : item.turn === 'random' ? distance(below.halfLength, below.halfThickness) : below.halfLength;
  const corners = isRound
    ? [{ x: item.x, z: item.z }]
    : [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([along, across]) => ({
        x: item.x + along! * below.halfLength * below.cos + across! * below.halfThickness * below.sin,
        z: item.z - along! * below.halfLength * below.sin + across! * below.halfThickness * below.cos,
      }));
  if (cover.shape === 'cylinder' && !cover.onItsSide) {
    return corners.every(({ x, z }) => distance(x - cover.x, z - cover.z) + reach <= above.halfLength + SLACK);
  }
  // Shrunk by the reach of something round, whose middle must then be inside.
  const inner = { ...above, halfLength: above.halfLength - reach + SLACK, halfThickness: above.halfThickness - reach + SLACK };
  return inner.halfLength > 0 && inner.halfThickness > 0 && corners.every((corner) => nearestTo(inner, corner).away <= 0);
}

/** How an object stands to a piece of furniture on the ground. */
export function placeUnder(item: ObjectSpec, cover: ObjectSpec): 'clear' | 'partly' | 'beneath' {
  if (item === cover || item.raised || cover.raised || !overlapsSolid(footprint(cover), item)) return 'clear';
  return isWithin(item, cover) ? 'beneath' : 'partly';
}

/** The settings of a Mechanic, as far as they matter here. They may be unfinished, because the editor asks too. */
interface Settings {
  readonly type: string;
  readonly under?: readonly string[];
}

/** The kinds of furniture that hide things in a Level. */
export function coversOf(mechanics: readonly Settings[] = []): ReadonlySet<string> {
  return new Set(mechanics.flatMap(({ type, under }) => (type === 'hide' && under ? under : [])));
}

/** Finds what starts out hidden: the place of each hidden object in the list, with that of the furniture above it. */
export function findHidden(objects: readonly ObjectSpec[], mechanics?: readonly Settings[]): ReadonlyMap<number, number> {
  const kinds = coversOf(mechanics);
  const hidden = new Map<number, number>();
  if (kinds.size === 0) return hidden;
  const covers = objects.flatMap((spec, index) => (kinds.has(spec.kind) ? [index] : []));
  objects.forEach((spec, index) => {
    if (kinds.has(spec.kind)) return;
    const cover = covers.find((each) => placeUnder(spec, objects[each]!) === 'beneath');
    if (cover !== undefined) hidden.set(index, cover);
  });
  return hidden;
}
