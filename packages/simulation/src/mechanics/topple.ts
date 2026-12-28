import { z } from 'zod';
import type { Hole } from '../simulation.ts';
import { nearestTo } from '../solid.ts';
import { rotate, type Vec3 } from '../vector.ts';
import { defineMechanic, type MovableObject } from './mechanic.ts';
import { Scatter, type Fallen } from './scatter.ts';
import { footprint, restsOn } from './stacks.ts';

/** How far something may shift or lean and still hold up what stands on it: in metres, and as a cosine. */
const SHIFTED = 0.2;
const LEANING = 0.97;
/** Steps for which stacks are put to sleep at the start. Physics wakes everything in the first, when it finds what touches. */
const SLEEPING_STEPS = 3;

/** It scatters once it topples. */
interface Piece extends Fallen {
  readonly start: Vec3;
  /** What it stands on. Empty for the base of a stack. */
  readonly on: readonly Piece[];
  /** Whether the opening reaches under what holds it up. */
  isOverHole: boolean;
}

/** Finds everything that starts on something else, and what is beneath it. Whatever stands lower comes first. */
function findPieces(objects: readonly MovableObject[]): Piece[] {
  const byHeight = objects.toSorted((a, b) => (a.state.spec.raised ?? 0) - (b.state.spec.raised ?? 0));
  const pieces = new Map<MovableObject, Piece>();
  const add = (object: MovableObject, on: readonly Piece[]) => {
    const piece: Piece = { object, start: object.state.position, on, way: null, stuck: 0, isOverHole: false };
    pieces.set(object, piece);
    return piece;
  };
  for (const object of byHeight) {
    const beneath = byHeight.filter((other) => restsOn(object.state.spec, other.state.spec));
    if (beneath.length > 0) add(object, beneath.map((other) => pieces.get(other) ?? add(other, [])));
  }
  return [...pieces.values()].toSorted((a, b) => a.start[1] - b.start[1]);
}

function hasMoved({ object: { state }, start }: Piece): boolean {
  const { position, rotation, spec } = state;
  const [dx, dy, dz] = [position[0] - start[0], position[1] - start[1], position[2] - start[2]];
  if (dx * dx + dy * dy + dz * dz > SHIFTED * SHIFTED) return true;
  // One that starts on its side is upright when its own x axis is.
  return Math.abs(rotate(spec.onItsSide ? [1, 0, 0] : [0, 1, 0], rotation)[1]) < LEANING;
}

/**
 * Stacks that topple. A stack is whatever a Level places on top of something else, so the layout decides how large it
 * is. It stands perfectly still until the hole gets far enough under its base, or something knocks it. Then
 * everything above comes down and scatters. What has fallen always slides on until it lies on open ground, so
 * that the hole can reach it.
 */
export const topple = defineMechanic({
  settings: z
    .strictObject({
      type: z.literal('topple'),
      stability: z
        .number()
        .min(0)
        .max(1)
        .default(0.5)
        .describe('How far under its base the hole gets before a stack topples: 0 for as soon as it touches, 1 for the middle.'),
      scatter: z.number().min(0.5).max(6).default(2.5).describe('How fast falling objects spread out, in metres per second.'),
    })
    .describe('Everything that is raised onto another object falls and scatters once the hole takes what is beneath it.'),

  start({ stability, scatter: speed }, random) {
    const scatter = new Scatter(speed, random);
    let pieces: readonly Piece[] | undefined;
    let sleeping = SLEEPING_STEPS;

    /** Whether the hole has got far enough under the base of a stack. */
    const isUndermined = ({ object: { state: { spec } } }: Piece, hole: Hole): boolean => {
      const { halfLength, halfThickness } = footprint(spec);
      return nearestTo(footprint(spec, stability * Math.min(halfLength, halfThickness)), hole).away < hole.radius;
    };

    return {
      step(moment) {
        const { hole, objects } = moment;
        pieces ??= findPieces(objects);
        if (sleeping > 0) {
          sleeping -= 1;
          for (const { object } of pieces) object.sleep();
        }
        const standing = new Set(objects);
        const holds = (piece: Piece): boolean =>
          piece.way === null && standing.has(piece.object) && !hasMoved(piece) && (piece.on.length > 0 || !isUndermined(piece, hole));
        // From the bottom up, so that a whole stack comes down at once.
        for (const piece of pieces) {
          const { object, on } = piece;
          if (on.length > 0 && piece.way === null && (hasMoved(piece) || !on.every(holds))) scatter.send(piece);
          if (!standing.has(object)) continue;
          if (piece.way !== null) scatter.slide(piece, moment);
          piece.isOverHole = on.length === 0 ? nearestTo(footprint(object.state.spec), hole).away < hole.radius : on.some(({ isOverHole }) => isOverHole);
          if (piece.way === null && !piece.isOverHole && !hasMoved(piece)) object.ignoreHole();
        }
      },
    };
  },
});
