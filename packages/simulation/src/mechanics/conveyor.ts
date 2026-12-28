import { z } from 'zod';
import { spot as spotFields } from '../fields.ts';
import { STEP, toTicks } from '../physics.ts';
import type { Spot } from '../path.ts';
import { sinCos } from '../vector.ts';
import { Belt, RUN_OFF, turnable } from './belts.ts';
import { type BeltState, defineMechanic, type MovableObject } from './mechanic.ts';

/** How far ahead along the belt things head, in metres, which brings them to its middle and round its corners. */
const LOOK_AHEAD = 1.5;
/** Things leave an open end in these directions by turns, in degrees from straight on, so that they don't block it. */
const WAYS = [0, 60, -60, 30, -30] as const;
/** How much longer than it should take something may be carried away from the end before it is left where it is. */
const SLACK = 1.5;
/** Turns a sine into degrees, for an angle small enough that it makes no difference. */
const DEGREES = 180 / Math.PI;

const settings = z.strictObject({
  type: z.literal('conveyor'),
  path: z
    .array(z.tuple([z.number().meta({ title: 'X' }), z.number().meta({ title: 'Z' })]))
    .min(2, 'must have at least 2 points')
    .max(100)
    .meta({
      examples: [[[-6, -6], [6, -6]]],
      description: 'The middle of the belt, in metres from the middle of the Level. It runs from the first point to the last. End it on another belt to join them.',
    }),
  closed: z.boolean().default(false).describe('Joins the last point to the first, so that things go round and round.'),
  corner: z.number().min(0).max(30).default(3).describe('How far before and after each point the belt starts and finishes its turn, in metres.'),
  width: z.number().min(1).max(8).default(2.4).describe('Metres across.'),
  speed: z.number().positive().max(5).meta({ examples: [1.2], description: 'Metres per second.' }),
  switch: z.strictObject(spotFields).optional().describe('A plate in the floor. Each time the hole passes over its middle, the belt turns round. Belts can share one.'),
});

export type ConveyorSettings = z.output<typeof settings>;

/** Something that has left the end of the belt, on its way to where it comes to rest. */
interface Leaving {
  readonly way: Spot;
  /** Steps left until it stops. */
  ticks: number;
}

/**
 * A belt in the floor that carries whatever stands on it, around corners and onto the belt that it joins. The hole
 * passes beneath it as it does beneath any floor, so physics alone decides what falls in. Things that reach an open
 * end are fanned out beyond it, so that they don't pile up and hold back what follows.
 */
export const conveyor = defineMechanic({
  settings,

  start(own, _random, all) {
    const { speed } = own;
    const { belt: there, back = there } = turnable(own);
    let belt = there;
    /** Not known until the first step. A hole that starts on the plate hasn't passed over it. */
    let isOver: boolean | undefined;
    let switched = 0;
    const read = (): BeltState | undefined => own.switch && Object.freeze({ mechanic: all.indexOf(own), isReversed: belt !== there, switched });
    let shown = read();
    const isJoined = all.some((other) => other.type === 'conveyor' && other !== own && there.joins(new Belt(other as ConveyorSettings)));
    let aboard = new Set<number>();
    const leaving = new Map<number, Leaving>();
    let left = 0;

    const carry = (object: MovableObject, spot: Spot, along: number): void => {
      const [aimX, aimZ] = belt.ahead(along, LOOK_AHEAD);
      const dx = aimX - spot[0];
      const dz = aimZ - spot[1];
      const away = Math.sqrt(dx * dx + dz * dz) || 1;
      object.carry((dx / away) * speed, (dz / away) * speed);

      const [fromX, fromZ] = belt.headingAt(along - 0.25);
      const [toX, toZ] = belt.headingAt(along + 0.25);
      const bend = 2 * (toX * fromZ - toZ * fromX);
      if (Math.abs(bend) < 0.01) return;
      // Only as fast as it really moves, so that something held back doesn't spin on the spot.
      const { previous } = object.state;
      const moved = ((spot[0] - previous.position[0]) * toX + (spot[1] - previous.position[2]) * toZ) / STEP;
      object.turn(bend * DEGREES * Math.min(speed, Math.max(0, moved)));
    };

    const leave = (index: number): void => {
      const [sin, cos] = sinCos(WAYS[left % WAYS.length]!);
      left += 1;
      const [x, z_] = belt.out;
      leaving.set(index, { way: [x * cos - z_ * sin, x * sin + z_ * cos], ticks: toTicks((belt.width * RUN_OFF * SLACK) / speed) });
    };

    return {
      get belt() {
        return shown;
      },
      step({ objects, hole }) {
        if (own.switch) {
          const [offX, offZ] = [hole.x - own.switch.x, hole.z - own.switch.z];
          const wasOver = isOver;
          isOver = offX * offX + offZ * offZ < hole.radius * hole.radius;
          if (isOver && wasOver === false) {
            belt = belt === there ? back : there;
            switched += 1;
            leaving.clear();
            shown = read();
          }
        }
        const now = new Set<number>();
        for (const object of objects) {
          const { index, state } = object;
          const spot: Spot = [state.position[0], state.position[2]];
          const along = belt.placeOf(spot);
          if (along !== null) {
            now.add(index);
            leaving.delete(index);
            carry(object, spot, along);
            continue;
          }
          // The belt that it joins takes over from here.
          if (isJoined) continue;
          if (aboard.has(index) && belt.isPastEnd(spot)) leave(index);
          const its = leaving.get(index);
          if (!its) continue;
          its.ticks -= 1;
          const beyond = Math.sqrt((spot[0] - belt.end[0]) * (spot[0] - belt.end[0]) + (spot[1] - belt.end[1]) * (spot[1] - belt.end[1]));
          if (its.ticks <= 0 || beyond > belt.width * RUN_OFF) leaving.delete(index);
          else object.carry(its.way[0] * speed, its.way[1] * speed);
        }
        aboard = now;
      },
    };
  },
});
