import type { ObjectSpec } from '../objects.ts';
import type { Spot } from '../path.ts';
import { nearestTo, type Solid } from '../solid.ts';
import { sinCos } from '../vector.ts';
import { Belt, RUN_OFF } from './belts.ts';
import type { MechanicSettings } from './index.ts';

interface Surroundings {
  /** Half the width and depth of the area in which the hole can reach everything. */
  readonly halfWidth: number;
  readonly halfDepth: number;
  readonly objects: readonly (ObjectSpec | undefined)[];
  readonly solids: readonly { readonly type: string; readonly index: number; readonly solid: Solid }[];
}

interface Problem {
  readonly path: (string | number)[];
  readonly message: string;
}

/** Metres beyond half its width that the inside of a bend keeps, so that a belt never folds over itself. */
const TIGHTEST = 0.3;
/** How far something may reach over the edge of a belt that it stands beside, in metres. */
const TOUCHING = 0.05;

const apart = ([ax, az]: Spot, [bx, bz]: Spot) => Math.sqrt((ax - bx) * (ax - bx) + (az - bz) * (az - bz));

/** The points at which a belt turns too sharply for what it carries. */
export function findSharpBends(path: readonly Spot[], corner: number, closed: boolean, width: number): readonly number[] {
  return path.flatMap((point, index) => {
    if (!closed && (index === 0 || index === path.length - 1)) return [];
    const before = path[(index + path.length - 1) % path.length]!;
    const after = path[(index + 1) % path.length]!;
    const [back, on] = [apart(point, before), apart(point, after)];
    if (back === 0 || on === 0) return [index];
    // The cosine of the turn, and from it the sine and cosine of half of it.
    const turn = ((point[0] - before[0]) * (after[0] - point[0]) + (point[1] - before[1]) * (after[1] - point[1])) / (back * on);
    const halfSin = Math.sqrt(Math.max(0, (1 - turn) / 2));
    if (halfSin < 0.01) return [];
    // The radius of the curve that roundCorners makes, where it is tightest.
    const radius = (Math.min(corner, back / 2, on / 2) * ((1 + turn) / 2)) / halfSin;
    return radius < width / 2 + TIGHTEST ? [index] : [];
  });
}

/** An object as a solid with straight sides, to measure how far it is from a belt. */
function footprint({ shape, size: [width, height, depth], x, z, onItsSide, turn = 0 }: ObjectSpec): Solid {
  const alongX = (onItsSide ? height : width) / 2;
  if (shape === 'sphere' || (shape === 'cylinder' && !onItsSide)) return { x, z, halfLength: 0, halfThickness: 0, sin: 0, cos: 1, rounding: alongX };
  if (turn === 'random') return { x, z, halfLength: 0, halfThickness: 0, sin: 0, cos: 1, rounding: Math.sqrt(alongX * alongX + (depth * depth) / 4) };
  const [sin, cos] = sinCos(turn);
  return { x, z, halfLength: alongX, halfThickness: depth / 2, sin, cos };
}

/**
 * Finds belts on which things would jam or get out of reach: that leave the Level, turn too sharply, run into a wall
 * or an object, or overlap. Two belts may meet only where one of them ends on the other.
 */
export function findConveyorProblems(mechanics: readonly MechanicSettings[], { halfWidth, halfDepth, objects, solids }: Surroundings): Problem[] {
  const belts = mechanics.flatMap((mechanic, index) => (mechanic.type === 'conveyor' ? [{ index, settings: mechanic, belt: new Belt(mechanic) }] : []));
  const problems: Problem[] = [];

  for (const { index, settings, belt } of belts) {
    const problem = (message: string, ...path: (string | number)[]) => problems.push({ path: ['mechanics', index, ...path], message });
    const half = belt.width / 2;
    if (belt.closed && settings.path.length < 3) problem('needs at least 3 points to go round', 'path');
    const sharp = findSharpBends(settings.path, settings.corner, belt.closed, belt.width);
    for (const place of sharp) problem(`turns too sharply for a belt ${belt.width} m wide: give it a larger corner, and more room to the points beside it`, 'path', place);
    // The rest compares the belt's shape, which makes no sense until its bends do.
    if (sharp.length > 0) continue;

    const isJoined = belts.some((other) => belt.joins(other.belt));
    const runOff = belt.width * RUN_OFF;
    const beyond: Spot = [belt.end[0] + belt.out[0] * runOff, belt.end[1] + belt.out[1] * runOff];
    const middles = belt.sample();
    // Things that leave an open end need room too. A belt that turns round has two.
    const before: Spot = [belt.start[0] - belt.into[0] * runOff, belt.start[1] - belt.into[1] * runOff];
    const ends = belt.closed || isJoined ? [] : settings.switch ? [before, beyond] : [beyond];
    const spots = [...middles.map(({ spot }) => spot), ...ends];
    if (settings.switch) {
      const { x, z } = settings.switch;
      if (Math.abs(x) > halfWidth || Math.abs(z) > halfDepth) problem('is out of reach of the hole', 'switch');
      if (isJoined || belts.some((other) => other.belt.joins(belt))) problem('must not be joined to another belt, because it turns round', 'switch');
    }
    if (spots.some(([x, z]) => Math.abs(x) + half > halfWidth || Math.abs(z) + half > halfDepth)) {
      problem(`must stay from ${(-halfWidth).toFixed(2)} to ${halfWidth.toFixed(2)} along x and ${(-halfDepth).toFixed(2)} to ${halfDepth.toFixed(2)} along z, with ${runOff} m beyond an open end, so that everything on it is within reach of the hole`, 'path');
    }
    for (const { type, index: place, solid } of solids) {
      if (spots.some(([x, z]) => nearestTo(solid, { x, z }).away < half)) problem(`runs into the ${type} at obstacles[${place}], where things would get stuck`, 'path');
    }

    objects.forEach((spec, place) => {
      if (!spec || belts.some((other) => other.belt.placeOf([spec.x, spec.z]) !== null)) return;
      const solid = footprint(spec);
      if (!spots.some(([x, z]) => nearestTo(solid, { x, z }).away < half - TOUCHING)) return;
      problems.push({ path: ['layout', 'placements', place], message: `the "${spec.kind}" stands in the way of the belt at mechanics[${index}]: put its middle on the belt, or all of it beside the belt` });
    });

    const isNearItself = middles.some((a) =>
      middles.some((b) => {
        const between = Math.abs(a.along - b.along);
        const along = belt.closed ? Math.min(between, belt.line.length - between) : between;
        // Around the tightest bend, two places this far apart along the belt are still a belt's width apart.
        return along > 2 * belt.width && apart(a.spot, b.spot) < belt.width;
      }),
    );
    if (isNearItself) problem('overlaps itself', 'path');

    for (const other of belts) {
      if (other.index >= index) break;
      const reach = belt.width + other.belt.width;
      // Where one ends on the other, they have to overlap.
      const isMeeting = (one: Belt, joined: Belt, along: number) => one.joins(joined) && along > one.line.length - reach;
      const others = other.belt.sample();
      const overlaps = middles.some((a) =>
        others.some((b) => {
          if (apart(a.spot, b.spot) >= reach / 2) return false;
          return !isMeeting(belt, other.belt, a.along) && !isMeeting(other.belt, belt, b.along);
        }),
      );
      if (overlaps) problem(`overlaps the belt at mechanics[${other.index}], which only the end of a belt may do`, 'path');
    }
  }
  return problems;
}
