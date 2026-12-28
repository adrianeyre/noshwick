import { z } from 'zod';
import { lyingSides } from '../fit.ts';
import { massOf } from '../objects.ts';
import { Loop, roundCorners, type Spot } from '../path.ts';
import { STEP, toTicks } from '../physics.ts';
import type { Pose } from '../simulation.ts';
import { nearestTo, type Solid } from '../solid.ts';
import type { Quat } from '../vector.ts';
import { defineMechanic, type BellState, type Moment, type Person } from './mechanic.ts';

/** Metres from the middle of a person to their side. The hole's rim comes no closer. */
export const PERSON_RADIUS = 0.4;
/** Metres between one row of a crowd and the next, and between two people in a row. */
const ROW_GAP = 1.25;
const SIDE_GAP = 0.95;
/** How far each person strays from their place in the crowd, in metres, so that nobody marches. */
const STRAY = 0.16;
/** How much faster than the crowd someone walks to catch up. */
const HURRY = 1.6;
/** Metres ahead at which a person looks for the hole, and at which they aim along the path. */
const NOTICE = 1.4;
const LOOK_AHEAD = 1.2;
/** Seconds that a person has beyond an undisturbed walk. After that they no longer hold up the hole, whatever it does. */
export const PATIENCE = 5;
/** Seconds between the last person's time and the next ring, in which every path is certain to be clear. */
export const CLEAR = 3;
/** The heaviest object that a person nudges out of the way. */
const NUDGES = 3;
/** Metres of the path over which a person appears at one door and disappears at the other. */
const DOORWAY = 0.9;
/** Shares of a turn that a person makes in each step. */
const TURNING = 0.18;

const kind = z.string();
const crowd = z.strictObject({
  path: z
    .array(z.tuple([z.number().meta({ title: 'X' }), z.number().meta({ title: 'Z' })]))
    .min(2, 'must have at least 2 points')
    .max(100)
    .meta({ examples: [[[-6, -17], [-6, 17]]], description: 'The way from one door to another, in metres from the middle of the Level. Both ends must be beyond its edge, where the hole never goes.' }),
  corner: z.number().min(0).max(30).default(2).describe('How far before and after each point the path starts and finishes its turn, in metres.'),
  size: z.int().min(1).max(40).meta({ examples: [10], description: 'How many people come out.' }),
  abreast: z.int().min(1).max(4).default(2).describe('How many walk side by side.'),
});

export type BellSettings = z.output<typeof settings>;
export type CrowdSettings = z.output<typeof crowd>;

const settings = z.strictObject({
  type: z.literal('bell'),
  first: z.number().min(0).max(300).meta({ examples: [10], description: 'Seconds from the first drag until the bell first rings.' }),
  every: z.number().min(5).max(300).meta({ examples: [40], description: 'Seconds from one ring to the next. Everyone must be back inside by then.' }),
  warning: z.number().min(2).max(10).default(3).describe('Seconds that the bell rings before the doors open.'),
  speed: z.number().min(0.5).max(4).default(1.8).describe('Metres per second that people walk.'),
  people: z.array(kind).min(1, 'must name at least one model').max(12).meta({ examples: [['pupil red']], description: 'The models of the people, who are mixed evenly.' }),
  crowds: z.array(crowd).min(1, 'must have at least one crowd').max(8).describe('The crowds that each ring lets out.'),
});

/** Half the width of a crowd that nothing disturbs, in metres. */
export function halfWidth({ abreast }: Pick<CrowdSettings, 'abreast'>): number {
  return ((abreast - 1) * SIDE_GAP) / 2 + STRAY + PERSON_RADIUS;
}

export function pathOf({ path, corner }: Pick<CrowdSettings, 'path' | 'corner'>): Loop {
  return new Loop(roundCorners(path, corner, false), false);
}

/** Seconds from a ring until everyone in a crowd is certain to be out of the hole's way. */
export function secondsOut(crowdSettings: CrowdSettings, { warning, speed }: Pick<BellSettings, 'warning' | 'speed'>): number {
  const rows = Math.ceil(crowdSettings.size / crowdSettings.abreast);
  return warning + ((rows - 1) * ROW_GAP + pathOf(crowdSettings).length) / speed + PATIENCE;
}

interface Walker {
  readonly id: number;
  readonly kind: string;
  readonly path: Loop;
  /** Steps after the doors open at which they come out, and at which they no longer hold up the hole. */
  readonly leaves: number;
  readonly late: number;
  /** Metres to the side of the path that they keep. */
  readonly lane: number;
  /** Null while they are inside. */
  out: {
    /** Metres along the path. */
    along: number;
    /** Steps since the doors opened. */
    ticks: number;
    /** Which way round the hole they are going, or 0 while it isn't in their way. */
    side: -1 | 0 | 1;
    /** The way that they face. */
    front: Spot;
    pose: Pose;
    previous: Pose;
  } | null;
}

/** Someone standing at a spot, facing along a unit step. */
function stand([x, z_]: Spot, [frontX, frontZ]: Spot): Pose {
  // The half angle, found without trigonometry, which engines may round differently.
  const w = Math.sqrt(Math.max(0, (1 + frontZ) / 2));
  const y = Math.sqrt(Math.max(0, (1 - frontZ) / 2)) * (frontX < 0 ? -1 : 1);
  return Object.freeze({ position: Object.freeze([x, 0, z_] as const), rotation: Object.freeze([0, y, 0, w] as Quat) });
}

const lengthOf = (x: number, z_: number) => Math.sqrt(x * x + z_ * z_);

/** The way along a path at a place, as a unit step. */
function directionAt(path: Loop, along: number): Spot {
  const from = path.at(along - 0.1);
  const to = path.at(along + 0.1);
  const long = lengthOf(to[0] - from[0], to[1] - from[1]) || 1;
  return [(to[0] - from[0]) / long, (to[1] - from[1]) / long];
}

/** Whether a person at a spot would be in a wall, in something that they can't nudge aside, or outside the Level. */
function isBlocked([x, z_]: Spot, { solids, objects, area }: Moment): boolean {
  if (Math.abs(x) > area.halfWidth || Math.abs(z_) > area.halfDepth) return true;
  if (solids.some((solid) => nearestTo(solid, { x, z: z_ }).away < PERSON_RADIUS)) return true;
  return objects.some(({ state: { spec, position } }) => {
    if (massOf(spec) <= NUDGES) return false;
    const { length, across } = lyingSides(spec);
    return lengthOf(x - position[0], z_ - position[2]) < (length + across) / 4 + PERSON_RADIUS;
  });
}

/**
 * A bell that lets crowds out. It rings as a warning, and then people leave their doors, walk along set paths and go in
 * at another door. The hole can't pass through them, and nothing can swallow or hurt them: they walk round its rim.
 * Because they never wait for it, every path is clear again before the next ring, so nobody can shut the hole in or
 * keep it from a Target for good.
 */
export const bell = defineMechanic({
  settings,

  start({ first, every, warning, speed, people, crowds }, random) {
    const walkers: Walker[] = [];
    for (const each of crowds) {
      const path = pathOf(each);
      const lateAfter = toTicks(path.length / speed + PATIENCE);
      for (let index = 0; index < each.size; index += 1) {
        const row = Math.floor(index / each.abreast);
        const inRow = Math.min(each.abreast, each.size - row * each.abreast);
        const stray = () => (random() * 2 - 1) * STRAY;
        const leaves = toTicks((row * ROW_GAP + stray() + STRAY) / speed);
        walkers.push({
          id: walkers.length,
          kind: people[(walkers.length + Math.floor(random() * 2)) % people.length]!,
          path,
          leaves,
          late: toTicks((row * ROW_GAP) / speed) + lateAfter,
          lane: ((index % each.abreast) - (inRow - 1) / 2) * SIDE_GAP + stray(),
          out: null,
        });
      }
    }
    /** Steps since the bell last started to ring. It starts as far before the first ring as that is away. */
    let sinceRing = -toTicks(first);
    let rings = 0;

    function comeOut(walker: Walker): void {
      const front = directionAt(walker.path, 0);
      const [x, z_] = walker.path.at(0);
      const pose = stand([x - front[1] * walker.lane, z_ + front[0] * walker.lane], front);
      walker.out = { along: 0, ticks: walker.leaves, side: 0, front, pose, previous: pose };
    }

    function walk(walker: Walker, moment: Moment): void {
      const out = walker.out!;
      const { hole } = moment;
      const [x, , z_] = out.pose.position;
      out.ticks += 1;

      // Towards a place a little further along their own lane.
      const ahead = Math.min(walker.path.length, out.along + LOOK_AHEAD);
      const way = directionAt(walker.path, ahead);
      const [aimX, aimZ] = walker.path.at(ahead);
      let goX = aimX - way[1] * walker.lane - x;
      let goZ = aimZ + way[0] * walker.lane - z_;
      if (ahead === walker.path.length) {
        // Straight on through the last door.
        goX += way[0];
        goZ += way[1];
      }
      const far = lengthOf(goX, goZ) || 1;
      [goX, goZ] = [goX / far, goZ / far];

      const offX = x - hole.x;
      const offZ = z_ - hole.z;
      const away = lengthOf(offX, offZ) || 1e-6;
      const [outX, outZ] = away > 1e-6 ? [offX / away, offZ / away] : [1, 0];
      const reach = hole.radius + PERSON_RADIUS;
      const gap = away - reach;
      const inward = -(goX * outX + goZ * outZ);
      if (gap < NOTICE && inward > 0) {
        if (out.side === 0) {
          // The shorter way round, unless there is no room for a person there.
          const across = goX * -outZ + goZ * outX;
          const shorter = across === 0 ? Math.sign(walker.lane) || 1 : Math.sign(across);
          const beside = (side: number): Spot => [hole.x - outZ * side * reach, hole.z + outX * side * reach];
          const isRoom = (side: number) => !isBlocked(beside(side), moment);
          out.side = isRoom(shorter) || !isRoom(-shorter) ? (shorter as -1 | 1) : (-shorter as -1 | 1);
        }
        // Along the rim, the more so the closer it is.
        const near = Math.min(1, 1 - Math.max(0, gap) / NOTICE);
        const [roundX, roundZ] = [-outZ * out.side, outX * out.side];
        goX = goX * (1 - near) + (roundX + outX * 0.05) * near;
        goZ = goZ * (1 - near) + (roundZ + outZ * 0.05) * near;
        const long = lengthOf(goX, goZ) || 1;
        [goX, goZ] = [goX / long, goZ / long];
      } else if (gap >= NOTICE || inward < -0.3) {
        out.side = 0;
      }

      // Whoever has fallen behind hurries, and whoever is ahead waits for nobody.
      const planned = (out.ticks - walker.leaves) * STEP * speed;
      const pace = speed * Math.min(HURRY, 1 + Math.max(0, planned - out.along - 0.1) * 0.5) * STEP;
      let [nextX, nextZ] = [x + goX * pace, z_ + goZ * pace];

      // The rim never gets beneath their feet, however fast the hole comes or grows.
      const [fromX, fromZ] = [nextX - hole.x, nextZ - hole.z];
      const from = lengthOf(fromX, fromZ) || 1e-6;
      if (from < reach) [nextX, nextZ] = [hole.x + (fromX / from) * reach, hole.z + (fromZ / from) * reach];

      const turnedX = out.front[0] + (goX - out.front[0]) * TURNING;
      const turnedZ = out.front[1] + (goZ - out.front[1]) * TURNING;
      const long = lengthOf(turnedX, turnedZ);
      // About to turn right round, they start to one side.
      out.front = long > 0.01 ? [turnedX / long, turnedZ / long] : [-out.front[1], out.front[0]];
      out.previous = out.pose;
      out.pose = stand([nextX, nextZ], out.front);
      out.along = Math.max(out.along, walker.path.nearest([nextX, nextZ], out.along, 2 * reach + LOOK_AHEAD).along);
      const [endX, endZ] = walker.path.at(walker.path.length);
      if (out.along >= walker.path.length - 0.05 || lengthOf(endX - nextX, endZ - nextZ) < 0.3) walker.out = null;
    }

    /** Nudges light things aside, so that nobody walks through one that has rolled into their way. */
    function nudge({ objects }: Moment): void {
      const out = walkers.filter((walker) => walker.out);
      if (out.length === 0) return;
      for (const object of objects) {
        const { spec, position } = object.state;
        if (massOf(spec) > NUDGES) continue;
        const { length, across } = lyingSides(spec);
        const reach = (length + across) / 4 + PERSON_RADIUS;
        for (const walker of out) {
          const [x, , z_] = walker.out!.pose.position;
          const [dx, dz] = [position[0] - x, position[2] - z_];
          const away = lengthOf(dx, dz);
          if (away >= reach || away === 0) continue;
          object.carry((dx / away) * speed, (dz / away) * speed);
        }
      }
    }

    return {
      step(moment) {
        if (moment.started) sinceRing += 1;
        if (sinceRing === toTicks(every)) sinceRing = 0;
        if (moment.started && sinceRing === 0) rings += 1;
        const sinceDoors = sinceRing - toTicks(warning);
        for (const walker of walkers) {
          if (walker.out) walk(walker, moment);
          else if (rings > 0 && sinceDoors === walker.leaves) comeOut(walker);
        }
        nudge(moment);
      },
      get inTheWay(): readonly Solid[] {
        return walkers.flatMap(({ out, late }) => {
          if (!out || out.ticks >= late) return [];
          const [x, , z_] = out.pose.position;
          return [{ x, z: z_, halfLength: 0, halfThickness: 0, sin: 0, cos: 1, rounding: PERSON_RADIUS }];
        });
      },
      get people(): readonly Person[] {
        return walkers.flatMap(({ id, kind: model, out, path }) => {
          if (!out) return [];
          const solidity = Math.min(1, out.along / DOORWAY, (path.length - out.along) / DOORWAY);
          return [Object.freeze({ id, kind: model, ...out.pose, previous: out.previous, solidity: Math.max(0, solidity) })];
        });
      },
      get bell(): BellState {
        const left = rings > 0 ? toTicks(warning) - sinceRing : 0;
        return Object.freeze({ rings, warning: Math.max(0, left) * STEP, isOut: walkers.some(({ out }) => out !== null) });
      },
    };
  },
});
