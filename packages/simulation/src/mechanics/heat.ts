import { z } from 'zod';
import { STEP, toTicks } from '../physics.ts';
import type { Hole, ObjectState } from '../simulation.ts';
import { rotate } from '../vector.ts';
import { defineMechanic, type HeatedObject, type MovableObject } from './mechanic.ts';

/** Seconds without touching anything hot after which the next touch counts as another burn. */
const APART = 0.5;

/** Metres along the ground from a point to the side of an object, or 0 beneath it. */
function gapTo({ spec, position, rotation }: ObjectState, { x, z: z_ }: Pick<Hole, 'x' | 'z'>): number {
  const offX = x - position[0];
  const offZ = z_ - position[2];
  const [width, , depth] = spec.size;
  if (spec.shape === 'sphere' || (spec.shape === 'cylinder' && !spec.onItsSide)) return Math.max(0, Math.sqrt(offX * offX + offZ * offZ) - width / 2);
  // In its own axes, where its sides are straight.
  const [qx, qy, qz, qw] = rotation;
  const [alongX, , alongZ] = rotate([offX, 0, offZ], [-qx, -qy, -qz, qw]);
  const dx = Math.max(0, Math.abs(alongX) - width / 2);
  const dz = Math.max(0, Math.abs(alongZ) - depth / 2);
  return Math.sqrt(dx * dx + dz * dz);
}

/** A phase of some steps, once a number of them are over. */
function during(phase: HeatedObject['phase'], gone: number, ticks: number): Omit<HeatedObject, 'object'> {
  return { phase, left: (ticks - gone) * STEP, share: gone / ticks };
}

const settings = z.strictObject({
  type: z.literal('heat'),
  kinds: z
    .array(z.string().meta({ refers: 'kind' }))
    .min(1, 'must name at least one kind of object')
    .describe('The kinds of object that heat up and cool down.'),
  first: z.number().min(0).max(300).meta({ examples: [6], description: 'Seconds from the first drag until the first of them starts to heat up.' }),
  warning: z.number().min(1.5).max(10).default(2).describe('Seconds for which each one steams and flashes before it is hot.'),
  hot: z.number().min(0.5).max(60).meta({ examples: [4], description: 'Seconds for which it is hot.' }),
  cool: z.number().min(2).max(120).meta({ examples: [6], description: 'Seconds for which it is then cool, and safe to swallow.' }),
  stagger: z.number().min(0).max(60).default(0).describe('Seconds between one starting and the next, in the order that they are placed. With none, all of them heat up together.'),
  scale: z.number().min(0.3).max(0.95).default(0.65).describe('Share of its width that is left to a hole that touches a hot one.'),
  seconds: z.number().min(0.5).max(20).default(3).describe('Seconds that the Shrink lasts after the last touch.'),
});

export type HeatSettings = z.output<typeof settings>;

/**
 * Objects that heat up and cool down over and over, such as pans. One that is hot Shrinks a hole that touches it.
 * Nothing else about them changes: physics decides what falls in, so a cool one can be swallowed if it fits.
 */
export const heat = defineMechanic({
  settings,

  start({ kinds, first, warning, hot, cool, stagger, scale, seconds }) {
    const [warningTicks, hotTicks, coolTicks] = [warning, hot, cool].map(toTicks) as [number, number, number];
    const cycle = warningTicks + hotTicks + coolTicks;
    /** The step of play on which each one starts to heat up, by its place in the Level. */
    let starts: ReadonlyMap<number, number> | null = null;
    let tick = 0;
    let sinceTouch = Infinity;
    let burns = 0;
    let heated: readonly HeatedObject[] = Object.freeze([]);

    const phaseAt = (since: number): Omit<HeatedObject, 'object'> => {
      if (since < 0) return { phase: 'cool', left: -since * STEP, share: 1 };
      const now = since % cycle;
      if (now < warningTicks) return during('warning', now, warningTicks);
      if (now < warningTicks + hotTicks) return during('hot', now - warningTicks, hotTicks);
      return during('cool', now - warningTicks - hotTicks, coolTicks);
    };

    const order = (objects: readonly MovableObject[]) =>
      new Map(objects.filter(({ state: { spec } }) => !spec.pickup && kinds.includes(spec.kind)).map(({ index }, place) => [index, toTicks(first + place * stagger)]));

    return {
      get heated() {
        return heated;
      },
      get burns() {
        return burns;
      },
      step({ objects, hole, started, shrink }) {
        // Before anything can have been swallowed, so that the order never changes.
        starts ??= order(objects);
        if (started) tick += 1;
        sinceTouch += 1;
        let touches = false;
        const now: HeatedObject[] = [];
        for (const { index, state } of objects) {
          const start = starts.get(index);
          if (start === undefined) continue;
          const its = Object.freeze({ object: index, ...phaseAt(tick - start) });
          now.push(its);
          if (its.phase === 'hot' && gapTo(state, hole) < hole.radius) touches = true;
        }
        heated = Object.freeze(now);
        if (!touches) return;
        if (sinceTouch > toTicks(APART)) burns += 1;
        sinceTouch = 0;
        shrink(scale, seconds);
      },
    };
  },
});
