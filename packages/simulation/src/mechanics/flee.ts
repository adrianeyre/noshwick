import { z } from 'zod';
import { lyingSides } from '../fit.ts';
import { toTicks } from '../physics.ts';
import type { Hole } from '../simulation.ts';
import { nearestTo } from '../solid.ts';
import { rotate, sinCos } from '../vector.ts';
import { defineMechanic, type Moment, type MovableObject } from './mechanic.ts';

/**
 * The fastest that an animal may run, in metres per second. The hole starts with a top speed of 7 and only
 * gets faster, so it can catch any animal, even one that never tires.
 */
const FASTEST = 5.5;
/** A tired animal's speed, as a share of its own. */
const TIRED = 0.35;
/** It calms down once the hole is this many times as far away as when it noticed it. */
const CALM = 1.4;
/** How much animals of a kind differ in when they notice the hole, so that a flock doesn't move as one. */
const VARIETY = 0.15;
/** Seconds between decisions about where to run. */
const DECIDE = 0.1;
/** Directions to choose from, as unit steps along x and z. */
const WAYS = Array.from({ length: 16 }, (_, index) => {
  const [sin, cos] = sinCos((index * 360) / 16);
  return { x: cos, z: sin };
});
/** Metres ahead at which it looks for something in the way. */
const LOOK = [0.5, 1, 1.75, 2.5] as const;
/** It never runs more towards the hole than this, as the cosine of the angle from straight away. */
const NEAREST_WAY = -0.3;
/** How much an open way and keeping its direction count, next to getting away from the hole. */
const OPENNESS = 1.2;
const STEADINESS = 0.35;
/** Degrees per second that it turns. */
const TURNING = 540;
/** The cosine of the furthest that it can lean and still run. */
const UPRIGHT = 0.8;

interface Way {
  readonly x: number;
  readonly z: number;
}

const animal = z.strictObject({
  notice: z.number().positive().max(20).meta({ examples: [1.5], description: "Metres between the animal and the hole's rim at which it notices the hole." }),
  speed: z.number().positive().max(FASTEST).meta({ examples: [1.6], description: 'Metres per second.' }),
  stamina: z.number().min(0.5).max(60).meta({ examples: [3], description: 'Seconds that it can run before it tires.' }),
  rest: z.number().min(0).max(60).meta({ examples: [4], description: 'Seconds that it is then slow.' }),
});

interface Animal {
  readonly notice: number;
  readonly speed: number;
  /** In steps. */
  readonly stamina: number;
  readonly rest: number;
  /** The step in every few on which it decides, so that a flock spreads out the work. */
  readonly turn: number;
  running: boolean;
  /** Steps that it has run since it was fresh. */
  spent: number;
  /** Steps until it has recovered from being tired. */
  tired: number;
  /** Null while it is cornered. */
  way: Way | null;
}

/** Whether a spot is on something solid, or too close to it for an animal that is `reach` from its middle to its side. */
function isBlocked(x: number, z_: number, reach: number, self: MovableObject, { objects, area, solids }: Moment): boolean {
  if (Math.abs(x) > area.halfWidth - reach || Math.abs(z_) > area.halfDepth - reach) return true;
  // As far from a wall as from the edge, or it could hide in a corner that the round hole can't reach.
  if (solids.some((solid) => nearestTo(solid, { x, z: z_ }).away < Math.max(reach, area.margin))) return true;
  return objects.some((other) => {
    if (other === self) return false;
    const { spec, position, rotation } = other.state;
    const offX = x - position[0];
    const offZ = z_ - position[2];
    const furthest = Math.max(...spec.size) + reach;
    if (Math.abs(offX) > furthest || Math.abs(offZ) > furthest) return false;
    // In the other object's own axes, where its sides are straight.
    const [qx, qy, qz, qw] = rotation;
    const local = rotate([offX, 0, offZ], [-qx, -qy, -qz, qw]);
    let gap = 0;
    local.forEach((along, axis) => {
      const beyond = Math.max(0, Math.abs(along) - spec.size[axis]! / 2);
      gap += beyond * beyond;
    });
    return gap < reach * reach;
  });
}

/** The best way to run, or null if every way is blocked or leads to the hole. */
function chooseWay(object: MovableObject, current: Way | null, hole: Hole, moment: Moment): Way | null {
  const [x, , z_] = object.state.position;
  const offX = x - hole.x;
  const offZ = z_ - hole.z;
  const distance = Math.sqrt(offX * offX + offZ * offZ) || 1;
  // Its shorter side, because it turns to face the way that it runs.
  const reach = lyingSides(object.state.spec).across / 2;
  let best: Way | null = null;
  let most = -Infinity;
  for (const way of WAYS) {
    const away = (way.x * offX + way.z * offZ) / distance;
    if (away < NEAREST_WAY) continue;
    const obstacle = LOOK.findIndex((ahead) => isBlocked(x + way.x * ahead, z_ + way.z * ahead, reach, object, moment));
    if (obstacle === 0) continue;
    const open = (obstacle < 0 ? LOOK.length : obstacle) / LOOK.length;
    const steady = current ? way.x * current.x + way.z * current.z : 0;
    const score = away + open * OPENNESS + steady * STEADINESS;
    if (score > most) {
      most = score;
      best = way;
    }
  }
  return best;
}

/** Turns it towards a direction, and returns how nearly it faces that way, from -1 to 1. */
function face(object: MovableObject, { x, z: z_ }: Way): number {
  const [frontX, , frontZ] = rotate([0, 0, 1], object.state.rotation);
  const facing = frontX * x + frontZ * z_;
  const side = frontZ * x - frontX * z_;
  const full = side < 0 ? -1 : 1;
  object.turn(TURNING * (facing < 0 ? full : side));
  return facing;
}

/**
 * Animals that run from the hole. Each kind has its own settings. They run around solid objects and stay in
 * the Level, slow down when they tire, and stand still when they are cornered.
 */
export const flee = defineMechanic({
  settings: z.strictObject({
    type: z.literal('flee'),
    animals: z
      .record(z.string().meta({ refers: 'kind' }), animal)
      .refine((animals) => Object.keys(animals).length > 0, 'must name at least one kind of object')
      .meta({ minProperties: 1, description: 'The kinds of object that run away.' }),
  }),

  start({ animals }, random) {
    const known = new Map<MovableObject, Animal>();
    const every = toTicks(DECIDE);
    let tick = 0;

    function meet(object: MovableObject): Animal | undefined {
      const { kind } = object.state.spec;
      const settings = Object.hasOwn(animals, kind) ? animals[kind] : undefined;
      if (!settings) return undefined;
      const { notice, speed, stamina, rest } = settings;
      const met: Animal = {
        notice: notice * (1 + (random() * 2 - 1) * VARIETY),
        speed,
        stamina: toTicks(stamina),
        rest: toTicks(rest),
        turn: known.size % every,
        running: false,
        spent: 0,
        tired: 0,
        way: null,
      };
      known.set(object, met);
      return met;
    }

    function run(object: MovableObject, its: Animal, moment: Moment): void {
      const { hole } = moment;
      const { position, rotation } = object.state;
      const offX = position[0] - hole.x;
      const offZ = position[2] - hole.z;
      const distance = Math.sqrt(offX * offX + offZ * offZ);
      const gap = distance - hole.radius;

      const noticed = !its.running && gap < its.notice;
      if (noticed) its.running = true;
      else if (gap > its.notice * CALM) its.running = false;
      if (its.tired > 0) its.tired -= 1;
      if (!its.running) {
        its.way = null;
        its.spent = Math.max(0, its.spent - its.stamina / Math.max(1, its.rest));
        return;
      }
      // With the hole beneath it or on its side, its legs are no use.
      if (gap <= 0 || rotate([0, 1, 0], rotation)[1] < UPRIGHT) return;

      if (noticed || tick % every === its.turn) its.way = chooseWay(object, its.way, hole, moment);
      if (!its.way) {
        face(object, { x: -offX / distance, z: -offZ / distance });
        object.carry(0, 0);
        return;
      }
      if (its.tired === 0) {
        its.spent += 1;
        if (its.spent >= its.stamina) {
          its.spent = 0;
          its.tired = its.rest;
        }
      }
      const facing = face(object, its.way);
      // Slower until it has turned, so that it doesn't seem to run sideways.
      const speed = its.speed * (its.tired > 0 ? TIRED : 1) * Math.max(0.3, (1 + facing) / 2);
      object.carry(its.way.x * speed, its.way.z * speed);
    }

    return {
      step(moment) {
        tick += 1;
        for (const object of moment.objects) {
          const its = known.get(object) ?? meet(object);
          if (its) run(object, its, moment);
        }
      },
    };
  },
});
