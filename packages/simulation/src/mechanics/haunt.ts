import { z } from 'zod';
import { boundingRadius } from '../objects.ts';
import { ownKind } from '../fields.ts';
import { STEP, toTicks } from '../physics.ts';
import { keepOut, nearestTo } from '../solid.ts';
import { sinCos } from '../vector.ts';
import { defineMechanic, type GhostState, type Moment, type MovableObject } from './mechanic.ts';

/** Metres per second at which a ghost floats to the next piece, and how near its middle it must come. */
const FLOATING = 4.5;
const ARRIVED = 0.15;
/** Metres from the rim at which the hole startles a ghost, which then lets go. */
const STARTLED = 0.6;
/** A ghost chooses among this many of the nearest pieces, so that it wanders and yet never crosses the whole house. */
const CHOICES = 5;
/** Metres per second below which a piece has been set down. */
const SET_DOWN = 0.05;
/** The ways that it may take a piece, in degrees. */
const WAYS = [0, 45, 90, 135, 180, 225, 270, 315] as const;
/** Metres that a ghost keeps what it moves from other things. */
const ROOM = 0.1;
/** Metres between the places along a way that are looked at. */
const PACE = 0.5;
/**
 * How hard a piece is sped up and slowed down, in metres per second squared: at most the first, and less for one that is
 * tall for its base: the second times its narrower side as a share of its height. Any harder tips a tall clock over.
 */
const GENTLE = 6;
const STEADY = 7;
/** How near its middle the widest hole must get to a piece to swallow it, as a share of the hole's radius. */
const REACH = 0.95;

const settings = z.strictObject({
  type: z.literal('haunt'),
  ghosts: z.int().min(1).max(5).default(1).describe('How many ghosts there are. Each moves one piece at a time.'),
  kinds: z
    .array(ownKind)
    .min(1, 'must name at least one kind of object')
    .describe('The kinds of object that ghosts move.'),
  first: z.number().min(0).max(120).default(3).describe('Seconds from the first drag until the ghosts set off.'),
  rest: z.number().min(0.5).max(30).default(2).describe('Seconds that a ghost rests before it goes to another piece.'),
  warning: z.number().min(1).max(10).default(1.5).describe('Seconds for which a piece trembles in a ring of light before a ghost moves it.'),
  distance: z.number().min(1).max(20).default(5).describe('Metres that a ghost moves a piece at most.'),
  speed: z.number().min(0.5).max(4).default(1.8).describe('Metres per second at which a piece is moved.'),
});

export type HauntSettings = z.output<typeof settings>;

interface Ghost {
  x: number;
  z: number;
  phase: GhostState['phase'];
  /** Steps left of the phase, if it lasts for a time. */
  ticks: number;
  piece: number | null;
  way: readonly [x: number, z: number];
  /** Metres left to go, and metres per second now. */
  left: number;
  speed: number;
}

const reachOf = (object: MovableObject) => boundingRadius(object.state.spec);

/** Metres from an object's middle to its furthest corner, seen from above. */
function cornerOf({ state: { spec: { shape, size: [width, , depth] } } }: MovableObject): number {
  return shape === 'box' ? Math.sqrt(width * width + depth * depth) / 2 : Math.max(width, depth) / 2;
}

/** Metres per second squared at which a piece can be sped up and slowed down while it stays upright. */
function pullOf({ state: { spec: { size: [width, height, depth] } } }: MovableObject): number {
  return Math.min(GENTLE, (STEADY * Math.min(width, depth)) / height);
}

/** Whether the hole could still get to a spot at its last Tier, when it no longer fits between some walls. */
function isInReach(x: number, z_: number, { area: { halfWidth, halfDepth, margin }, solids }: Moment): boolean {
  if (solids.length === 0) return true;
  // The room beside a wall is a set share of the widest hole's radius.
  const widest = margin / (1 - Math.SQRT1_2);
  const hole = keepOut({ x, z: z_ }, widest, solids, halfWidth + margin - widest, halfDepth + margin - widest);
  if (!hole) return false;
  const [offX, offZ] = [hole.x - x, hole.z - z_];
  return Math.sqrt(offX * offX + offZ * offZ) <= widest * REACH;
}

/** What is left of the way that another piece is being moved. */
interface Run {
  readonly piece: number;
  readonly way: Ghost['way'];
  readonly metres: number;
}

/** Whether a piece that is being moved has room at a spot, which nothing else may be in or on its way to. */
function isClear(piece: MovableObject, x: number, along: number, moment: Moment, runs: readonly Run[]): boolean {
  const { objects, solids, area, hole } = moment;
  const { size: [width, , depth] } = piece.state.spec;
  const half = Math.max(width, depth) / 2;
  if (Math.abs(x) > area.halfWidth - half || Math.abs(along) > area.halfDepth - half) return false;
  if (solids.some((solid) => nearestTo(solid, { x, z: along }).away < half + area.margin)) return false;
  const near = (otherX: number, otherZ: number, reach: number) => (otherX - x) * (otherX - x) + (otherZ - along) * (otherZ - along) < reach * reach;
  // Any nearer, the hole would startle the ghost on the way.
  if (near(hole.x, hole.z, hole.radius + reachOf(piece) + STARTLED)) return false;
  if (!isInReach(x, along, moment)) return false;
  return !objects.some((other) => {
    if (other === piece) return false;
    const { position: [otherX, , otherZ] } = other.state;
    const reach = cornerOf(piece) + cornerOf(other) + ROOM;
    const run = runs.find(({ piece: index }) => index === other.index);
    if (!run) return near(otherX, otherZ, reach);
    const { way: [wayX, wayZ], metres } = run;
    const nearest = Math.min(metres, Math.max(0, (x - otherX) * wayX + (along - otherZ) * wayZ));
    return near(otherX + wayX * nearest, otherZ + wayZ * nearest, reach);
  });
}

/** Metres that a piece can be moved one way, up to some metres, before anything is in the way. */
function clearRun(piece: MovableObject, [wayX, wayZ]: Ghost['way'], most: number, moment: Moment, runs: readonly Run[]): number {
  const [x, , along] = piece.state.position;
  let metres = 0;
  while (metres < most) {
    const next = Math.min(most, metres + PACE);
    if (!isClear(piece, x + wayX * next, along + wayZ * next, moment, runs)) break;
    metres = next;
  }
  return metres;
}

/** The way with the longest clear run, up to some metres, or null if there is hardly room to move at all. */
function findWay(piece: MovableObject, distance: number, random: () => number, moment: Moment, runs: readonly Run[]): { readonly way: readonly [number, number]; readonly metres: number } | null {
  const first = Math.floor(random() * WAYS.length);
  let best: ReturnType<typeof findWay> = null;
  for (let turn = 0; turn < WAYS.length; turn += 1) {
    const [sin, cos] = sinCos(WAYS[(first + turn) % WAYS.length]!);
    const way = [cos, sin] as const;
    const metres = clearRun(piece, way, distance, moment, runs);
    if (metres > (best?.metres ?? 0.9)) best = { way, metres };
  }
  return best;
}

/**
 * Friendly ghosts that float from one piece of furniture to the next and move it somewhere else. The piece trembles
 * in a ring of light first, so that nobody is surprised. A hole that comes near startles a ghost, which then lets go.
 * Pieces start and stop gently, and stop early if anything else gets in the way, so that they stay upright.
 */
export const haunt = defineMechanic({
  settings,

  start({ ghosts: count, kinds, first, rest, warning, distance, speed }, random, _all, { width, depth }) {
    const all: Ghost[] = Array.from({ length: count }, (_, index) => ({
      x: ((index + 0.5) / count - 0.5) * width * 0.8,
      z: (index % 2 === 0 ? -0.36 : -0.18) * depth,
      phase: 'resting',
      ticks: toTicks(first + index * 0.7),
      piece: null,
      way: [0, 0],
      left: 0,
      speed: 0,
    }));
    let state: readonly GhostState[] = [];
    const read = (before: readonly GhostState[]) =>
      Object.freeze(all.map(({ x, z: along, phase, piece }, index) => {
        const last = before[index];
        return Object.freeze({ x, z: along, phase, object: phase === 'warning' || phase === 'moving' ? piece : null, previous: Object.freeze({ x: last?.x ?? x, z: last?.z ?? along }) });
      }));
    state = read([]);

    const runsOf = (ghost: Ghost): Run[] =>
      all.flatMap(({ phase, piece, way, left }, index) => (phase === 'moving' && piece !== null && all[index] !== ghost ? [{ piece, way, metres: left }] : []));

    const stopFor = (ghost: Ghost, seconds: number): void => {
      ghost.phase = 'resting';
      ghost.ticks = toTicks(seconds);
      ghost.piece = null;
    };

    const choose = (ghost: Ghost, { objects, hole }: Moment): void => {
      const taken = new Set(all.map(({ piece }) => piece));
      const near = objects
        .filter((object) => kinds.includes(object.state.spec.kind) && !taken.has(object.index))
        .map((object) => {
          const [x, , along] = object.state.position;
          const [offX, offZ] = [x - hole.x, along - hole.z];
          const isFree = Math.sqrt(offX * offX + offZ * offZ) > hole.radius + reachOf(object) + STARTLED;
          return { object, isFree, away: (x - ghost.x) * (x - ghost.x) + (along - ghost.z) * (along - ghost.z) };
        })
        .filter(({ isFree }) => isFree)
        .toSorted((a, b) => a.away - b.away)
        .slice(0, CHOICES);
      const chosen = near[Math.floor(random() * near.length)];
      if (!chosen) {
        stopFor(ghost, rest);
        return;
      }
      ghost.phase = 'floating';
      ghost.piece = chosen.object.index;
    };

    const act = (ghost: Ghost, moment: Moment): void => {
      if (ghost.phase === 'resting') {
        ghost.ticks -= 1;
        if (ghost.ticks <= 0) choose(ghost, moment);
        return;
      }
      const piece = moment.objects.find(({ index }) => index === ghost.piece);
      if (!piece) {
        stopFor(ghost, rest);
        return;
      }
      const [x, , along] = piece.state.position;
      const [offX, offZ] = [x - moment.hole.x, along - moment.hole.z];
      const gap = Math.sqrt(offX * offX + offZ * offZ) - moment.hole.radius - reachOf(piece);
      // A piece on the move is set down gently, unless the hole is already under it.
      const isUnder = gap + reachOf(piece) < cornerOf(piece);
      if (ghost.phase === 'moving' ? isUnder : ghost.phase === 'warning' && gap < STARTLED) {
        stopFor(ghost, rest);
        return;
      }
      const [dx, dz] = [x - ghost.x, along - ghost.z];
      const away = Math.sqrt(dx * dx + dz * dz);
      const share = away === 0 ? 0 : Math.min(1, (FLOATING * STEP) / away);
      ghost.x += dx * share;
      ghost.z += dz * share;
      if (ghost.phase === 'floating') {
        if (away > ARRIVED) return;
        ghost.phase = 'warning';
        ghost.ticks = toTicks(warning);
        return;
      }
      if (ghost.phase === 'warning') {
        ghost.ticks -= 1;
        if (ghost.ticks > 0) return;
        const found = findWay(piece, distance, random, moment, runsOf(ghost));
        if (!found) {
          stopFor(ghost, rest);
          return;
        }
        ghost.phase = 'moving';
        ghost.way = found.way;
        ghost.left = found.metres;
        ghost.speed = 0;
        return;
      }
      const pull = pullOf(piece);
      const stopping = (ghost.speed * ghost.speed) / (2 * pull);
      // Something else may have been pushed into the way since.
      const ahead = Math.min(ghost.left, 2 * stopping + PACE);
      const isStopped = gap < STARTLED || clearRun(piece, ghost.way, ahead, moment, runsOf(ghost)) < ahead;
      if (isStopped) ghost.left = Math.min(ghost.left, stopping);
      const most = Math.sqrt(2 * pull * ghost.left);
      ghost.speed = Math.min(speed, ghost.speed + pull * STEP, most);
      ghost.left = Math.max(0, ghost.left - ghost.speed * STEP);
      if (most < SET_DOWN) stopFor(ghost, rest);
      else piece.carry(ghost.way[0] * ghost.speed, ghost.way[1] * ghost.speed);
    };

    return {
      get ghosts() {
        return state;
      },
      step(moment) {
        if (moment.started) for (const ghost of all) act(ghost, moment);
        state = read(state);
      },
    };
  },
});
