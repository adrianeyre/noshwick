import { z } from 'zod';
import { ownKind, spot } from '../fields.ts';
import { dropsIn } from '../fit.ts';
import type { ObjectSpec } from '../objects.ts';
import { STEP } from '../physics.ts';
import { nearestTo } from '../solid.ts';
import type { Quat, Vec3 } from '../vector.ts';
import { cranePath, dropOf, planTurns, type Turn } from './crane-loads.ts';
import { defineMechanic, type CraneState, type HeldObject, type Moment, type MovableObject } from './mechanic.ts';
import { lowestPoint, ON_THE_GROUND, Scatter, type Fallen } from './scatter.ts';
import { footprint } from './stacks.ts';

/** Metres of rope between the hook and the top of a load, and how far an empty hook hangs above where loads travel. */
export const SLING = 0.7;
const EMPTY = 1.6;
/** Share of the lifting in which the empty hook comes down, and of the warning in which the load does. */
const REACHING = 0.4;
const LOWERING = 0.6;
/** Share of the way back in which the empty hook goes up again. */
const RISING = 0.3;
/** How a load swings beneath the crane: how fast, in radians per second, and how much of that dies away in each swing. */
const SWING = 2.5;
const DAMPING = 0.5;
/** Metres of rope that a swing seems to have, which decides how far a load leans. */
const ROPE = 7;
/** Clear ground between the rim and a load that was too large to fall in, in metres. */
const BESIDE_RIM = 0.3;
/** Metres per second at which a load slides off whatever it came down on. */
const SLIDING_OFF = 2;
/** Metres in one step below which something that falls has come to rest. */
const AT_REST = 0.01;
/** Steps after which something that was let go is falling fast enough to tell when it stops. */
const FALLING_STEPS = 6;

const settings = z
  .strictObject({
    type: z.literal('crane'),
    x: spot.x.meta({ examples: [0], description: 'Where its tower stands, beyond the edge of the Level.' }),
    z: spot.z.meta({ examples: [-20] }),
    path: z
      .array(z.tuple([z.number().meta({ title: 'X' }), z.number().meta({ title: 'Z' })]))
      .min(2, 'must have at least 2 points')
      .max(100)
      .meta({
        examples: [[[-8, -20], [-8, 0]]],
        description: 'The line that the hook swings along and back. It picks up every load at the first point, which is beyond the edge of the Level.',
      }),
    corner: z.number().min(0).max(30).default(4).describe('How far before and after each point the path starts and finishes its turn, in metres.'),
    loads: z
      .array(ownKind)
      .min(1, 'must name at least one kind of object')
      .describe('The kinds of object that it carries. Place each one at the drop where it should land. They come in the order of the placements.'),
    drops: z
      .array(z.strictObject(spot))
      .min(1, 'must have at least one drop')
      .max(20)
      .meta({ examples: [[{ x: -8, z: 0 }]], description: 'Where it lets go. Each is on the path.' }),
    first: z.number().min(0).max(300).meta({ examples: [3], description: 'Seconds from the first drag until it picks up the first load.' }),
    speed: z.number().min(0.5).max(12).meta({ examples: [5], description: 'Metres per second at which the hook swings along the middle of its way.' }),
    warning: z.number().min(1.5).max(10).default(2.5).describe('Seconds for which a load hangs over its mark before it falls.'),
    pause: z.number().min(0).max(60).default(1).describe('Seconds between coming back and picking up the next load.'),
    height: z.number().min(2).max(9).default(6).describe('Metres between the ground and a load on its way. Everything beneath the path must be lower.'),
    release: z.number().min(1).max(9).default(3).describe('Metres above the ground from which it falls.'),
  })
  .describe('A crane swings loads over the Level and drops them where the ground is marked.');

export type CraneSettings = z.output<typeof settings>;

const clamp = (share: number) => Math.min(1, Math.max(0, share));
/** Starts and stops gently. */
const ease = (share: number) => share * share * (3 - 2 * share);
const mix = (from: number, to: number, share: number) => from + (to - from) * share;

/** A small lean about a horizontal axis, for a load that has swung some metres to one side. Its top stays nearest to the crane. */
function leanBy(x: number, z_: number, rotation: Quat): Quat {
  const [ax, az] = [-z_ / (2 * ROPE), x / (2 * ROPE)];
  const long = Math.sqrt(1 + ax * ax + az * az);
  const [lx, lz, lw] = [ax / long, az / long, 1 / long];
  const [qx, qy, qz, qw] = rotation;
  return [lw * qx + lx * qw - lz * qy, lw * qy - lx * qz + lz * qx, lw * qz + lx * qy + lz * qw, lw * qw - lx * qx - lz * qz];
}

/** One load, from when it waits to when it lies on the ground. */
interface Load extends Turn {
  readonly held: HeldObject;
  readonly index: number;
  readonly drop: { readonly x: number; readonly z: number };
  /** Metres along the path to its drop. */
  readonly along: number;
}

interface FallingLoad extends Fallen {
  /** Steps since it was let go. */
  ticks: number;
  hasLanded: boolean;
  readonly drop: Load['drop'];
}

/** Whether the opening is under any of an object where it is now. */
function isOverOpening({ state: { spec, position: [x, , along] } }: MovableObject, { hole }: Moment): boolean {
  return nearestTo(footprint({ ...spec, x, z: along }), hole).away < hole.radius;
}

/**
 * A crane that swings along a path, over and over, and drops a load at a marked spot each time. Every object of the
 * listed kinds that a Level places at a drop is a load, so the placements decide what comes, where and in which order.
 * Each one lies where the path starts until the crane comes for it, and touches nothing until the crane lets go. Then physics takes over: it falls into the hole if it fits
 * straight through, and one that is too large bounces off the rim and lies down beside it.
 */
export const crane = defineMechanic({
  settings,

  start(its: CraneSettings, random) {
    const { x: towerX, z: towerZ, warning, height, release } = its;
    const line = cranePath(its);
    const scatter = new Scatter(SLIDING_OFF, random);
    const reach = Math.max(...line.points.map(([x, along]) => Math.sqrt((x - towerX) * (x - towerX) + (along - towerZ) * (along - towerZ))));
    let loads: readonly Load[] | undefined;
    let falling: FallingLoad[] = [];
    let tick = 0;
    let current = 0;
    let landings = 0;
    /** How far the hook has swung from beneath the crane, and how fast it moves there, in metres and metres per second. */
    const swing = { x: 0, z: 0, speedX: 0, speedZ: 0 };
    let last: { readonly x: number; readonly z: number; readonly speedX: number; readonly speedZ: number } | undefined;
    let state: CraneState | undefined;

    const findOwn = (held: readonly HeldObject[]): readonly Load[] => {
      const own = held.flatMap((each) => {
        const { x, z: along, kind, raised = 0 } = each.state.spec;
        const place = dropOf(its, { kind, x, z: along, raised });
        return place < 0 ? [] : [{ held: each, drop: its.drops[place]! }];
      });
      const distances = own.map(({ drop }) => line.nearest([drop.x, drop.z]).along);
      const turns = planTurns(its, distances);
      return own.map((each, index) => ({ ...each, ...turns[index]!, along: distances[index]!, index: each.held.index }));
    };

    /** Lets the rope swing as the crane speeds up and slows down, and die away once it is still. */
    const swingRope = (x: number, along: number): void => {
      const before = last ?? { x, z: along, speedX: 0, speedZ: 0 };
      const [speedX, speedZ] = [(x - before.x) / STEP, (along - before.z) / STEP];
      swing.speedX += (-SWING * SWING * swing.x - 2 * DAMPING * SWING * swing.speedX) * STEP - (speedX - before.speedX);
      swing.speedZ += (-SWING * SWING * swing.z - 2 * DAMPING * SWING * swing.speedZ) * STEP - (speedZ - before.speedZ);
      swing.x += swing.speedX * STEP;
      swing.z += swing.speedZ * STEP;
      last = { x, z: along, speedX, speedZ };
    };

    /** How far along the path the crane is with a load, and how high the load's lowest point hangs. */
    const travel = (load: Load): { readonly along: number; readonly low: number; readonly phase: CraneState['phase'] } => {
      const share = (from: number, to: number) => clamp((tick - from) / (to - from));
      if (tick < load.lifted) return { along: 0, low: mix(0, height, ease(clamp((share(load.start, load.lifted) - REACHING) / (1 - REACHING)))), phase: tick < load.start ? 'waiting' : 'lifting' };
      if (tick < load.arrived) return { along: load.along * ease(share(load.lifted, load.arrived)), low: height, phase: 'swinging' };
      if (tick < load.released) return { along: load.along, low: mix(height, release, ease(clamp(share(load.arrived, load.released) / LOWERING))), phase: 'warning' };
      return { along: load.along * ease(1 - share(load.released, load.back)), low: release, phase: 'returning' };
    };

    /** The height of the hook, which is above whatever it carries, and comes down empty for the next load. */
    const hookHeight = (load: Load | undefined, tall: number, low: number): number => {
      const empty = height + EMPTY + SLING;
      if (!load || tick < load.start) return empty;
      if (tick < load.lifted) return low + mix(empty, tall + SLING, ease(clamp((tick - load.start) / (load.lifted - load.start) / REACHING)));
      if (tick < load.released) return low + tall + SLING;
      return mix(release + tall + SLING, empty, ease(clamp((tick - load.released) / (load.back - load.released) / RISING)));
    };

    /** Watches a load that was let go until it lies on open ground, and returns whether there is more to watch. */
    const follow = (load: FallingLoad, moment: Moment): boolean => {
      const { object } = load;
      if (object.state.phase !== 'standing') return false;
      // It is on its way from the rim to the ground beside it.
      if (!moment.objects.includes(object)) return true;
      load.ticks += 1;
      const { position, previous, spec } = object.state;
      const isResting = load.ticks > FALLING_STEPS && previous.position[1] - position[1] < AT_REST;
      const lowest = lowestPoint(object);
      if (!load.hasLanded) {
        if (lowest > ON_THE_GROUND && !isResting) return true;
        if (isOverOpening(object, moment)) {
          // Physics lets it in, or tips it in.
          if (dropsIn(spec, moment.hole.radius)) return false;
          object.hop(BESIDE_RIM, random() * 360);
          landings += 1;
          load.hasLanded = true;
          return true;
        }
        load.hasLanded = true;
        landings += 1;
      }
      if (load.way === null) {
        if (lowest <= ON_THE_GROUND) return false;
        // It came down on something, where the hole might never get to it.
        scatter.send(load);
      }
      scatter.slide(load, moment);
      return lowest > ON_THE_GROUND || !isResting;
    };

    return {
      get crane() {
        return state;
      },
      step(moment) {
        loads ??= findOwn(moment.held);
        if (moment.started) tick += 1;
        while (loads[current] && tick >= loads[current]!.back) current += 1;
        const load = loads[current];
        const { along, low, phase } = load ? travel(load) : { along: 0, low: 0, phase: 'done' as const };
        const [x, z_] = line.at(along);
        swingRope(x, z_);

        const isCarrying = load !== undefined && tick < load.released;
        const { spec, home }: { spec?: ObjectSpec; home?: Load['held']['home'] } = load ? { spec: load.held.state.spec, home: load.held.home } : {};
        // Its middle is half its height above the ground at home.
        const half = home?.position[1] ?? 0;
        if (isCarrying) {
          // On the ground it lies still.
          const hangs = Math.min(1, low / release);
          const lean = leanBy(swing.x * hangs, swing.z * hangs, home!.rotation);
          load.held.hold([x + swing.x * hangs, low + half, z_ + swing.z * hangs], lean);
        }
        const hook: Vec3 = [x + swing.x, hookHeight(load, 2 * half, low), z_ + swing.z];

        falling = falling.filter((each) => follow(each, moment));
        if (load && tick === load.released) {
          load.held.letGo();
          falling.push({ object: load.held.movable, way: null, stuck: 0, ticks: 0, hasLanded: false, drop: load.drop });
        }

        const landing = falling.find(({ hasLanded }) => !hasLanded);
        const marked = isCarrying ? { drop: load.drop, spec: spec! } : landing ? { drop: landing.drop, spec: landing.object.state.spec } : null;
        const print = marked && footprint(marked.spec);
        state = Object.freeze({
          x: towerX,
          z: towerZ,
          reach,
          trolley: Object.freeze({ x, z: z_ }),
          hook: Object.freeze(hook),
          previous: state ? Object.freeze({ trolley: state.trolley, hook: state.hook }) : Object.freeze({ trolley: { x, z: z_ }, hook }),
          phase,
          load: isCarrying ? load.index : null,
          mark: print && Object.freeze({ x: marked.drop.x, z: marked.drop.z, reach: Math.sqrt(print.halfLength * print.halfLength + print.halfThickness * print.halfThickness) }),
          left: phase === 'warning' ? (load!.released - tick) * STEP : 0,
          share: phase === 'warning' ? 1 - ((load!.released - tick) * STEP) / warning : phase === 'lifting' || phase === 'swinging' || phase === 'waiting' ? 0 : 1,
          remaining: loads.length - current - (load && !isCarrying ? 1 : 0),
          landings,
        });
      },
    };
  },
});
