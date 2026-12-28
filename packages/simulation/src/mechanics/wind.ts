import { z } from 'zod';
import { STEP, toTicks } from '../physics.ts';
import { sinCos } from '../vector.ts';
import { defineMechanic } from './mechanic.ts';

/** Gusts that push every object the same way. Round objects roll off; strong wind also slides flat ones. */
export const wind = defineMechanic({
  settings: z.strictObject({
    type: z.literal('wind'),
    direction: z.number().min(-360).max(360).describe('Degrees that the wind blows from the x axis towards the z axis.'),
    strength: z.number().positive().max(20).meta({ examples: [2], description: 'Metres per second squared. Above about 10 it overcomes friction.' }),
    gust: z.number().min(0.1).max(60).meta({ examples: [2], description: 'Seconds that each gust lasts. The seed chooses where this starts.' }),
    calm: z.number().min(0).max(60).meta({ examples: [4], description: 'Seconds of calm after each gust.' }),
  }),

  start({ direction, strength, gust, calm }, random) {
    const [sin, cos] = sinCos(direction);
    const gustTicks = toTicks(gust);
    const cycle = gustTicks + toTicks(calm);
    let tick = Math.floor(random() * cycle);
    return {
      step({ objects }) {
        const blowing = tick < gustTicks;
        tick = (tick + 1) % cycle;
        if (!blowing) return;
        for (const object of objects) object.push(cos * strength * STEP, sin * strength * STEP);
      },
    };
  },
});
