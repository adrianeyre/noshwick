import { z } from 'zod';
import { ownKind } from '../fields.ts';
import type { Pose } from '../simulation.ts';
import { rotate } from '../vector.ts';
import { defineMechanic } from './mechanic.ts';

/** The cosine of how far furniture can lean and still hide what is beneath it. */
const LEANING = 0.94;

/** Whether furniture has been shifted by some metres from where it stood, or tipped over. */
function hasMoved({ position, rotation }: Pose, start: Pose, metres: number): boolean {
  const [dx, dy, dz] = [position[0] - start.position[0], position[1] - start.position[1], position[2] - start.position[2]];
  if (dx * dx + dy * dy + dz * dz > metres * metres) return true;
  const up = rotate([0, 1, 0], rotation);
  const before = rotate([0, 1, 0], start.rotation);
  return up[0] * before[0] + up[1] * before[1] + up[2] * before[2] < LEANING;
}

/**
 * Things that hide under furniture. Whatever a Level places wholly beneath one of the listed kinds can't be seen or
 * touched until that furniture moves or falls into the hole. Then it leaps out and lands on clear ground nearby, where
 * it is an ordinary object. Which furniture hides something is part of the state, so that it can be drawn with a clue.
 */
export const hide = defineMechanic({
  settings: z
    .strictObject({
      type: z.literal('hide'),
      under: z
        .array(ownKind)
        .min(1, 'must name at least one kind of object')
        .describe('The kinds of furniture that hide whatever is placed wholly beneath them.'),
      moved: z.number().min(0.1).max(5).default(0.4).describe('Metres that furniture must be shifted before what is beneath it comes out.'),
      leap: z.number().min(0.2).max(6).default(0.8).describe("Metres of clear ground between the hole's rim and where things land."),
    })
    .describe('Things placed beneath furniture are hidden until it moves or is swallowed, and then leap out.'),

  start({ moved, leap }, random) {
    return {
      step({ hidden }) {
        for (const { cover, start, leapOut } of hidden) {
          if (cover.phase !== 'standing' || hasMoved(cover, start, moved)) leapOut(leap, random() * 360);
        }
      },
    };
  },
});
