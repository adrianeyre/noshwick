import { z } from 'zod';
import { Loop, roundCorners, type Spot } from '../path.ts';
import { STEP, toTicks } from '../physics.ts';
import { rotate } from '../vector.ts';
import { defineMechanic, type MovableObject } from './mechanic.ts';

/** How far from the route a vehicle can start and still join it, in metres. */
export const JOINING_DISTANCE = 1;
/** How quickly a vehicle speeds up and slows down, in metres per second squared. */
const SPEEDING_UP = 3;
const BRAKING = 9;
/** Metres per second of speed for each metre of free road, which makes vehicles slow down gently for a queue. */
const EAGERNESS = 1.5;
/** How far ahead of its front a vehicle steers, in metres. */
const LOOK_AHEAD = 1;
/** Degrees per second of turn for a vehicle that is at right angles to where it should head, and the most it turns. */
const STEERING = 300;
const FASTEST_TURN = 200;
/** A vehicle that leans further than this, or has sunk by this many metres, no longer has its wheels on the road. */
const LEANING = 0.94;
const SUNK = 0.15;
/** Seconds before a vehicle that has been knocked over rolls back onto its wheels, and its speed in degrees per second. */
const LYING = 0.6;
const RIGHTING = 200;
/** Seconds for which traffic waits for that. If something holds the vehicle down, the others then drive on. */
const WAITING = 4;

interface Vehicle {
  readonly object: MovableObject;
  readonly halfLength: number;
  /** Metres along the route. */
  along: number;
  /** Metres per second. */
  speed: number;
  /** Steps since its wheels last touched the road, not counting those spent at the hole. */
  offWheels: number;
  onWheels: boolean;
  /** Whether it is out of the Level, because it fell in. With Sorting it can come back, and then drives on. */
  isGone: boolean;
}

function isOnWheels({ position, rotation, spec }: MovableObject['state']): boolean {
  return rotate([0, 1, 0], rotation)[1] > LEANING && position[1] > spec.size[1] / 2 - SUNK;
}

/**
 * Vehicles that drive round a route and queue behind each other. Every object of the listed kinds that
 * starts on the route is one, so a Level sets how many there are by placing them. The same kind placed
 * anywhere else stays parked. A vehicle that tips into the hole stops driving, and physics does the rest:
 * it falls in, or it hangs there with a queue behind it until the hole moves on. One that is left on its
 * side rolls back onto its wheels.
 */
export const traffic = defineMechanic({
  settings: z.strictObject({
    type: z.literal('traffic'),
    route: z
      .array(z.tuple([z.number().meta({ title: 'X' }), z.number().meta({ title: 'Z' })]))
      .min(3, 'must have at least 3 corners')
      .max(100)
      .meta({
        examples: [[[-8, -8], [8, -8], [8, 8], [-8, 8]]],
        description: 'The corners of the route, in metres from the middle of the Level. The last joins the first.',
      }),
    corner: z.number().min(0).max(30).default(4).describe('How far before and after each corner vehicles start and finish turning, in metres.'),
    vehicles: z
      .array(z.string().meta({ refers: 'kind' }))
      .min(1, 'must name at least one kind of object')
      .describe('The kinds of object that drive.'),
    speed: z.number().positive().max(8).meta({ examples: [3], description: 'Metres per second on a clear road.' }),
    gap: z.number().min(0.5).max(20).default(1.5).describe('Metres that a vehicle leaves between itself and the one ahead.'),
  }),

  start({ route, corner, vehicles: kinds, speed: cruising, gap }) {
    const loop = new Loop(roundCorners(route, corner, true));
    let vehicles: readonly Vehicle[] | undefined;

    const findVehicles = (objects: readonly MovableObject[]): readonly Vehicle[] =>
      objects.flatMap((object) => {
        const { spec, position } = object.state;
        if (!kinds.includes(spec.kind) || spec.onItsSide) return [];
        const { along, away } = loop.nearest([position[0], position[2]]);
        if (away > JOINING_DISTANCE) return [];
        return [{ object, halfLength: spec.size[2] / 2, along, speed: cruising, offWheels: 0, onWheels: true, isGone: false }];
      });

    /** Metres from the front of a vehicle to the back of the one ahead of it. */
    const roadAhead = (vehicle: Vehicle, inTraffic: readonly Vehicle[]): number =>
      inTraffic.reduce((least, other) => {
        if (other === vehicle) return least;
        return Math.min(least, loop.wrap(other.along - vehicle.along) - vehicle.halfLength - other.halfLength);
      }, Infinity);

    const drive = (vehicle: Vehicle, inTraffic: readonly Vehicle[]): void => {
      const { object, halfLength } = vehicle;
      const free = roadAhead(vehicle, inTraffic) - gap;
      const wanted = Math.min(cruising, Math.max(0, free * EAGERNESS));
      vehicle.speed = Math.min(vehicle.speed + SPEEDING_UP * STEP, Math.max(vehicle.speed - BRAKING * STEP, wanted));

      const { position, rotation } = object.state;
      const [aimX, aimZ] = loop.at(vehicle.along + halfLength + LOOK_AHEAD);
      const dx = aimX - position[0];
      const dz = aimZ - position[2];
      const away = Math.sqrt(dx * dx + dz * dz) || 1;
      object.carry((dx / away) * vehicle.speed, (dz / away) * vehicle.speed);

      // The front of an object faces along its own z axis.
      const [frontX, , frontZ] = rotate([0, 0, 1], rotation);
      const across = (frontZ * dx - frontX * dz) / away;
      const facing = (frontX * dx + frontZ * dz) / away;
      const turn = facing > 0 ? across * STEERING : across < 0 ? -FASTEST_TURN : FASTEST_TURN;
      // A vehicle that is waiting can't turn on the spot.
      const rolling = Math.min(1, vehicle.speed / Math.min(1, cruising));
      object.turn(Math.min(FASTEST_TURN, Math.max(-FASTEST_TURN, turn)) * rolling);
    };

    return {
      step({ hole, objects }) {
        vehicles ??= findVehicles(objects);
        // One that is falling in is no longer among the objects, so the traffic behind it drives on.
        const standing = new Set(objects);
        for (const vehicle of vehicles) {
          const isBack = vehicle.isGone && standing.has(vehicle.object);
          vehicle.isGone = !standing.has(vehicle.object);
          if (!isBack) continue;
          const { position } = vehicle.object.state;
          vehicle.along = loop.nearest([position[0], position[2]]).along;
          vehicle.speed = 0;
        }
        const driving = vehicles.filter(({ isGone }) => !isGone);
        for (const vehicle of driving) {
          const { position } = vehicle.object.state;
          const spot: Spot = [position[0], position[2]];
          // Only nearby parts of the route count, or a vehicle could jump to a road that runs beside its own.
          vehicle.along = loop.nearest(spot, vehicle.along, 2 * vehicle.halfLength + LOOK_AHEAD).along;
          vehicle.onWheels = isOnWheels(vehicle.object.state);
          if (vehicle.onWheels) {
            vehicle.offWheels = 0;
            continue;
          }
          vehicle.speed = 0;
          const [dx, dz] = [spot[0] - hole.x, spot[1] - hole.z];
          const reach = hole.radius + vehicle.halfLength;
          if (dx * dx + dz * dz <= reach * reach) continue;
          vehicle.offWheels += 1;
          if (vehicle.offWheels > toTicks(LYING)) vehicle.object.right(RIGHTING);
        }
        const inTraffic = driving.filter(({ offWheels }) => offWheels < toTicks(WAITING));
        for (const vehicle of driving) if (vehicle.onWheels) drive(vehicle, inTraffic);
      },
    };
  },
});
