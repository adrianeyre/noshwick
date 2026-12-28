import { z } from 'zod';
import { metres } from '../fields.ts';
import { STEP, toTicks } from '../physics.ts';
import { defineMechanic, type WavesState } from './mechanic.ts';
import { isOnGround, Water } from './water.ts';

/** Metres per second at which a wave runs up the beach, and at which it runs back. */
const RUSHING = 5;
const DRAINING = 3;
/** Seconds for which a wave stands at its highest before it runs back. */
const HIGHEST = 0.6;
/** How strongly the water that runs back pulls, as a share of how strongly the wave pushed. */
const PULL = 0.75;

const settings = z.strictObject({
  type: z.literal('waves'),
  shore: metres.meta({ examples: [8], description: 'Metres from the north edge of the Level to the shore. All of that is sea.' }),
  reach: metres.meta({ examples: [22], description: 'Metres from the north edge to where each wave turns back.' }),
  first: z.number().min(2).max(120).default(6).describe('Seconds from the first drag until the first wave breaks.'),
  every: z.number().min(5).max(120).default(12).describe('Seconds from one wave to the next.'),
  warning: z.number().min(1.5).max(10).default(2.5).describe('Seconds before each wave for which the player is told that it is coming.'),
  speed: z.number().min(0.3).max(6).default(2.6).describe('Metres per second at which a wave would move something without any mass.'),
  heaviest: z.number().positive().max(200).default(30).describe('Mass from which something is too heavy for a wave. One of half this mass moves half as fast as the lightest.'),
});

export type WavesSettings = z.output<typeof settings>;

/** Seconds from when a wave leaves the shore until it is back there. */
export function waveSeconds({ shore, reach }: Pick<WavesSettings, 'shore' | 'reach'>): number {
  return (reach - shore) / RUSHING + HIGHEST + (reach - shore) / DRAINING;
}

/**
 * Waves that run up a beach from the north and back again. On the way up they wash things in, and on the way back they
 * take them out to sea. They keep time, and the player is told before each one.
 */
export const waves = defineMechanic({
  settings,

  start(its, _random, _all, { depth }) {
    const { shore, reach, first, every, warning } = its;
    const north = -depth / 2;
    const [firstTick, cycle, warningTicks] = [toTicks(first), toTicks(every), toTicks(warning)];
    const [rush, stand, drain] = [toTicks((reach - shore) / RUSHING), toTicks(HIGHEST), toTicks((reach - shore) / DRAINING)];
    const water = new Water();
    let tick = 0;
    let count = 0;

    const read = (): WavesState => {
      const since = tick < firstTick ? -1 : (tick - firstTick) % cycle;
      const until = tick < firstTick ? firstTick - tick : cycle - since;
      const coming = until <= warningTicks ? until * STEP : 0;
      const rest = { front: north + shore, way: 0 as const, coming, count };
      if (since < 0) return Object.freeze(rest);
      if (since < rush) {
        // It slows down as it climbs.
        const left = 1 - since / rush;
        return Object.freeze({ ...rest, front: north + reach - (reach - shore) * left * left, way: 1 as const });
      }
      if (since < rush + stand) return Object.freeze({ ...rest, front: north + reach });
      const share = (since - rush - stand) / drain;
      // And runs back faster and faster.
      if (share < 1) return Object.freeze({ ...rest, front: north + reach - (reach - shore) * share * share, way: -1 as const });
      return Object.freeze(rest);
    };
    let state = read();

    return {
      get waves() {
        return state;
      },
      step(moment) {
        if (moment.started) {
          tick += 1;
          if (tick >= firstTick && (tick - firstTick) % cycle === 0) count += 1;
        }
        state = read();
        const { front, way } = state;
        if (way !== 0) {
          for (const object of moment.objects) {
            const { spec, position, rotation } = object.state;
            // Whatever goes out comes to rest in the shallows, and not at the edge of the Level.
            const isIn = position[2] <= front && (way > 0 || position[2] > north + shore * 0.5);
            if (isIn && isOnGround(spec, position, rotation)) water.push(object, { x: 0, z: way > 0 ? 1 : -PULL }, its, moment);
          }
        }
        water.flow(moment);
      },
    };
  },
});
