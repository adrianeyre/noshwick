import { linesCross, type Spot } from '../path.ts';
import { nearestTo, type Solid } from '../solid.ts';
import { CLEAR, halfWidth, pathOf, PERSON_RADIUS, secondsOut } from './bell.ts';
import type { MechanicSettings } from './index.ts';

interface Layout {
  readonly width: number;
  readonly depth: number;
  /** Where each object stands, and half of how far it reaches along the ground. */
  readonly placements: readonly { readonly kind: string; readonly x: number; readonly z: number; readonly halfX: number; readonly halfZ: number }[];
  readonly solids: readonly { readonly type: string; readonly index: number; readonly solid: Solid }[];
}

interface Problem {
  /** From the Level's list of Mechanics. */
  readonly path: (string | number)[];
  readonly message: string;
}

/** Metres between the places at which a path is checked. */
const CHECK = 0.25;
/** The most people in a Level, so that a phone can draw them all. */
const MOST_PEOPLE = 80;

/** Finds crowds that would appear beside the hole, walk through something, or still be out when the bell rings again. */
export function findBellProblems(mechanics: readonly MechanicSettings[], { width, depth, placements, solids }: Layout): Problem[] {
  const problems: Problem[] = [];
  const earlier: { name: string; points: readonly Spot[] }[] = [];
  let people = 0;
  const beyond = ([x, z]: Spot) => Math.max(Math.abs(x) - width / 2, Math.abs(z) - depth / 2);
  mechanics.forEach((mechanic, index) => {
    if (mechanic.type !== 'bell') return;
    if (mechanics.findIndex(({ type }) => type === 'bell') !== index) {
      problems.push({ path: [index], message: 'a Level can only have one bell. Give it all of the crowds instead' });
      return;
    }
    mechanic.crowds.forEach((crowd, place) => {
      const at = [index, 'crowds', place];
      people += crowd.size;
      for (const end of [0, crowd.path.length - 1]) {
        if (beyond(crowd.path[end]!) >= PERSON_RADIUS) continue;
        problems.push({ path: [...at, 'path', end], message: `must be at least ${PERSON_RADIUS} m beyond the edge of the Level, so that nobody appears where the hole is` });
      }

      const needed = secondsOut(crowd, mechanic) + CLEAR;
      if (needed > mechanic.every) {
        problems.push({ path: [...at, 'size'], message: `needs ${needed.toFixed(1)} s to cross and leave the way clear, but the bell rings again after ${mechanic.every} s` });
      }

      const path = pathOf(crowd);
      const half = halfWidth(crowd);
      const hit = new Set<string>();
      for (let along = 0; along <= path.length; along += CHECK) {
        const [x, z] = path.at(along);
        for (const { kind, x: middleX, z: middleZ, halfX, halfZ } of placements) {
          const dx = Math.max(0, Math.abs(x - middleX) - halfX);
          const dz = Math.max(0, Math.abs(z - middleZ) - halfZ);
          if (dx * dx + dz * dz < half * half) hit.add(`the "${kind}" at ${middleX}, ${middleZ}`);
        }
        for (const { type, index: item, solid } of solids) if (nearestTo(solid, { x, z }).away < half) hit.add(`the ${type} at obstacles[${item}]`);
      }
      for (const thing of hit) problems.push({ path: [...at, 'path'], message: `leads into ${thing}` });

      const { points } = path;
      const crosses = (others: readonly Spot[]) =>
        points.slice(1).some((to, from) => others.slice(1).some((end, begin) => linesCross(points[from]!, to, others[begin]!, end)));
      for (const other of earlier) if (crosses(other.points)) problems.push({ path: [...at, 'path'], message: `crosses the path of ${other.name}` });
      earlier.push({ name: `mechanics[${index}].crowds[${place}]`, points });
    });
  });
  if (people > MOST_PEOPLE) problems.push({ path: [mechanics.findIndex(({ type }) => type === 'bell'), 'crowds'], message: `have ${people} people in all, and the most is ${MOST_PEOPLE}` });
  return problems;
}
