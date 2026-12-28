import { z } from 'zod';

// Settings that several parts of the Level format share. See level-file.ts for the hints that they give the editor.

export const name = z.string().regex(/^[a-z0-9]+(?:[ -][a-z0-9]+)*$/, 'must be lower-case words, such as "hay bale"');
export const metres = z.number().positive();
export const seconds = z.number().positive().max(60);
/** The name of one of the Level's own objects. */
export const ownKind = name.meta({ refers: 'kind' });
/** A spot on the ground, in metres from the middle of the Level. */
export const spot = { x: z.number(), z: z.number() };
/** Degrees about the vertical. */
export const degrees = z.number().min(-360).max(360);
/** The width of something to pick up. A larger one is easier to see once the hole has grown. */
export const pickupSize = z.number().min(0.5).max(5).default(1).describe('Metres across. Larger ones suit Levels with many Tiers.');
