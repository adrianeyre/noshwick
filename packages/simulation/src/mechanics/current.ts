import { z } from 'zod';
import { metres } from '../fields.ts';
import type { Spot } from '../path.ts';
import { sinCos } from '../vector.ts';
import { Belt } from './belts.ts';
import { defineMechanic } from './mechanic.ts';
import { isOnGround, Water } from './water.ts';

/** How far ahead along a stream things head, in metres, which keeps them near its middle and takes them round its bends. */
const LOOK_AHEAD = 1.8;
/** Things leave the end of a stream in these directions by turns, in degrees from straight on, so that they don't pile up. */
const WAYS = [0, 40, -40, 20, -20] as const;

const stream = z.strictObject({
  path: z
    .array(z.tuple([z.number().meta({ title: 'X' }), z.number().meta({ title: 'Z' })]))
    .min(2, 'must have at least 2 points')
    .max(60)
    .meta({ examples: [[[-10, -6], [0, -3], [10, -6]]], description: 'The middle of the stream, in metres from the middle of the Level. It runs from the first point to the last.' }),
  closed: z.boolean().default(false).describe('Joins the last point to the first, so that things go round and round.'),
  corner: z.number().min(0).max(30).default(5).describe('How far before and after each point the stream starts and finishes its turn, in metres.'),
  width: metres.min(2).max(12).default(4).describe('Metres across.'),
});

const settings = z.strictObject({
  type: z.literal('current'),
  streams: z.array(stream).min(1, 'must have at least one stream').max(8),
  speed: z.number().min(0.3).max(4).default(1.4).describe('Metres per second at which the current would move something without any mass.'),
  heaviest: z.number().positive().max(200).default(30).describe('Mass from which something is too heavy to be moved. One of half this mass moves half as fast as the lightest.'),
});

export type CurrentSettings = z.output<typeof settings>;

/** Sea currents: streams of water along a line, which take with them whatever is light enough, and leave it at their end. */
export const current = defineMechanic({
  settings,

  start(its) {
    const streams = its.streams.map((each) => new Belt(each));
    const water = new Water();
    return {
      step(moment) {
        // Nothing drifts away before the player begins.
        if (!moment.started) return;
        for (const object of moment.objects) {
          const { spec, position, rotation } = object.state;
          const spot: Spot = [position[0], position[2]];
          for (const each of streams) {
            const along = each.placeOf(spot);
            if (along === null || !isOnGround(spec, position, rotation)) continue;
            const [aimX, aimZ] = each.ahead(along, LOOK_AHEAD);
            const [dx, dz] = [aimX - spot[0], aimZ - spot[1]];
            const away = Math.sqrt(dx * dx + dz * dz) || 1;
            const isLeaving = !each.closed && along > each.line.length - each.width;
            const [sin, cos] = sinCos(isLeaving ? WAYS[object.index % WAYS.length]! : 0);
            water.push(object, { x: (dx * cos - dz * sin) / away, z: (dx * sin + dz * cos) / away }, its, moment);
          }
        }
        water.flow(moment);
      },
    };
  },
});
