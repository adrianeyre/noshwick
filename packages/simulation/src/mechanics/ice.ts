import { z } from 'zod';
import { degrees, metres } from '../fields.ts';
import { sinCos } from '../vector.ts';
import { defineMechanic } from './mechanic.ts';

/** How round the corners of a sheet of ice are, as a share of half its shorter side. */
export const ICE_ROUNDING = 0.8;

const settings = z.strictObject({
  type: z.literal('ice'),
  ice: z
    .array(z.strictObject({ x: z.number(), z: z.number(), width: metres.meta({ examples: [12] }), depth: metres.meta({ examples: [10] }), turn: degrees.default(0) }))
    .min(1, 'must have at least one sheet of ice')
    .max(12)
    .describe('Rectangles of ice with round corners, which are drawn too.'),
  grip: z.number().min(1.5).max(10).default(3.5).describe('How soon the hole goes where it is steered while its middle is on the ice. The lower, the further it slides.'),
});

export type IceSettings = z.output<typeof settings>;

/** Whether a spot is on a sheet of ice, whose corners are round. */
export function isOnIce(ice: IceSettings['ice'], x: number, along: number): boolean {
  return ice.some((sheet) => {
    const [sin, cos] = sinCos(sheet.turn);
    const [dx, dz] = [x - sheet.x, along - sheet.z];
    const [halfX, halfZ] = [sheet.width / 2, sheet.depth / 2];
    const round = Math.min(halfX, halfZ) * ICE_ROUNDING;
    const pastX = Math.max(0, Math.abs(dx * cos - dz * sin) - halfX + round);
    const pastZ = Math.max(0, Math.abs(dx * sin + dz * cos) - halfZ + round);
    return pastX * pastX + pastZ * pastZ <= round * round;
  });
}

/** Ice on which the hole slides: it takes a moment to get going, and glides on when it is let go. */
export const ice = defineMechanic({
  settings,

  start({ ice: sheets, grip }) {
    return {
      step() {},
      gripAt: (x, along) => (isOnIce(sheets, x, along) ? grip : null),
    };
  },
});
