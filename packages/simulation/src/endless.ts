import { Bot } from './bot.ts';
import { checkLevel, type LevelSpec } from './level.ts';
import type { CraneState, Person } from './mechanics/mechanic.ts';
import { footprint } from './mechanics/stacks.ts';
import { halfExtent, toPickupObject, type ObjectSpec } from './objects.ts';
import { toSolid } from './obstacles.ts';
import { toTicks, type Physics } from './physics.ts';
import type { Pilot, Playable } from './runner.ts';
import { NO_DRAG, Simulation, type Drag, type Hole, type ObjectState, type SimulationState } from './simulation.ts';
import { crossesSolid, nearestTo, type Solid } from './solid.ts';
import { sinCos } from './vector.ts';

/** The time that a run starts with, and that the first Wave adds, as shares of the Level's own time limit. */
const START = 0.7;
const FIRST = 0.6;
/** How slowly the time that a Wave adds goes down: the Wave after this many adds half as much as the first. */
const HALVING = 4;
/** Seconds in which everything sinks into the ground after a Wave, and in which the next one rises out of it. */
const SINKING = 0.6;
const RISING = 1;
/** The share of the rising that passes before what is furthest from the hole sets off, so that it spreads outwards. */
const SPREAD = 0.45;
/** Clear ground between the rim and whatever is about to rise, in metres. */
const GAP = 0.6;
/** How far below the ground the top of something starts, in metres. */
const BELOW = 0.1;
/** Where to look for clear ground: in rings this far apart around the hole, in metres, trying so many places in each. */
const RING = 0.5;
const WAYS = 32;

/** Seconds on the clock when a run starts. */
export function timeToStart({ timeLimit }: Pick<LevelSpec, 'timeLimit'>): number {
  return timeLimit * START;
}

/** Seconds that clearing a Wave adds, from Wave 1. Each adds less than the one before, and none adds nothing. */
export function timeForWave({ timeLimit }: Pick<LevelSpec, 'timeLimit'>, wave: number): number {
  return (timeLimit * FIRST * HALVING) / (HALVING + wave - 1);
}

const clamp = (share: number) => Math.min(1, Math.max(0, share));
/** Starts and stops gently. */
const ease = (share: number) => share * share * (3 - 2 * share);
const mix = (from: number, to: number, share: number) => from + (to - from) * share;

/** Metres of ground between a point and an object as a Level places it, which is less than 0 beneath it. */
function groundTo(spec: ObjectSpec, point: Drag): number {
  const { halfLength, halfThickness } = footprint(spec);
  // Turned at random, it is judged by the furthest that it could reach.
  if (spec.turn !== 'random') return nearestTo(footprint(spec), point).away;
  const [dx, dz] = [spec.x - point.x, spec.z - point.z];
  return Math.sqrt(dx * dx + dz * dz) - Math.sqrt(halfLength * halfLength + halfThickness * halfThickness);
}

/** Lowers something into the ground. At a depth of 1 the whole of it is out of sight. */
function lower(object: ObjectState, depth: number, before: number): ObjectState {
  if (object.phase === 'swallowed' || object.isHidden) return object;
  const { position: [x, y, z], rotation, spec } = object;
  const way = y + halfExtent(spec, rotation, 1) + BELOW;
  const at = (share: number) => Object.freeze({ position: Object.freeze([x, y - way * share, z] as const), rotation });
  return Object.freeze({ ...object, ...at(depth), previous: at(before) });
}

/** A crane on its way back to where it starts, with nothing on its hook. */
function restCrane(crane: CraneState, rest: CraneState, share: number, before: number): CraneState {
  const at = (part: number) => {
    const reached = ease(part);
    const [x, y, z] = crane.hook.map((value, axis) => mix(value, rest.hook[axis]!, reached)) as [number, number, number];
    return { trolley: { x: mix(crane.trolley.x, rest.trolley.x, reached), z: mix(crane.trolley.z, rest.trolley.z, reached) }, hook: [x, y, z] as const };
  };
  return Object.freeze({ ...rest, ...at(share), previous: at(before), phase: 'waiting', load: null, mark: null, left: 0, share: 0 });
}

/** The change from one Wave to the next. */
interface Refill {
  readonly added: number;
  /** Steps so far. */
  ticks: number;
  /** The last moment of the Wave before, and where the hole goes from there. */
  readonly from: SimulationState;
  readonly to: Drag;
}

/**
 * A run of Endless in one World. Each Wave is a new play of the same Level that carries on with the time that was
 * left, so nothing builds up however long the run is. In between, what is left of the World sinks into the ground and
 * the next Wave rises out of it, while the timer stands still and the hole returns to its starting size on ground that
 * stays clear. Everything that comes back is therefore seen to come, and never beneath the hole.
 */
export class Endless implements Playable {
  readonly #physics: Physics;
  readonly #level: LevelSpec;
  readonly #seed: number;
  /** Everything that a Wave puts on the ground, and the walls. */
  readonly #standing: readonly ObjectSpec[];
  readonly #walls: readonly Solid[];
  #simulation: Simulation;
  #wave = 1;
  /** Score of the Waves before this one. */
  #banked = 0;
  #tick = 0;
  #refill: Refill | null = null;
  /** The cranes before anything has moved them, which is known after the first step. */
  #restingCranes: readonly CraneState[] | null = null;
  #state: SimulationState | null = null;

  /** `startTime` is in seconds. */
  constructor(physics: Physics, level: LevelSpec, seed: number, startTime = timeToStart(level)) {
    checkLevel(level);
    const { obstacles = [], powerUps = [] } = level;
    this.#physics = physics;
    this.#level = level;
    this.#seed = seed;
    this.#standing = [...level.objects, ...[...obstacles.filter((item) => item.type === 'bomb'), ...powerUps].map(toPickupObject)];
    // A gate is shut again in each Wave.
    this.#walls = obstacles.flatMap((item) => (item.type === 'wall' || item.type === 'gate' ? [toSolid(item)] : []));
    this.#simulation = new Simulation(physics, { ...level, timeLimit: startTime }, seed);
  }

  get state(): SimulationState {
    this.#state ??= Object.freeze(this.#read());
    return this.#state;
  }

  /** Advances the run by one sixtieth of a second. Drags do nothing while the World refills. */
  step(drag: Drag = NO_DRAG): void {
    if (this.#simulation.state.result === 'failed') return;
    this.#state = null;
    this.#tick += 1;
    if (this.#refill) {
      this.#carryOn(this.#refill);
      return;
    }
    this.#simulation.step(drag);
    const { state } = this.#simulation;
    this.#restingCranes ??= state.cranes;
    if (state.result !== 'cleared') return;
    this.#refill = { added: timeForWave(this.#level, this.#wave), ticks: 0, from: state, to: this.#findClearGround(state.hole) };
    this.#wave += 1;
  }

  free(): void {
    this.#simulation.free();
  }

  #carryOn(refill: Refill): void {
    refill.ticks += 1;
    if (refill.ticks === toTicks(SINKING)) {
      const { from, to, added } = refill;
      // The old World is out of sight by now. Its memory goes first, so that there is never more than one.
      this.#simulation.free();
      this.#banked += from.score;
      const timeLimit = (from.timeLeft ?? 0) + added;
      this.#simulation = new Simulation(this.#physics, { ...this.#level, timeLimit }, (this.#seed + this.#wave - 1) % 4_294_967_296, { at: to, started: true });
    }
    if (refill.ticks >= toTicks(SINKING) + toTicks(RISING)) this.#refill = null;
  }

  #read(): SimulationState {
    const { state } = this.#simulation;
    const refill = this.#refill;
    if (!refill) return { ...state, tick: this.#tick, score: this.#banked + state.score, endless: Object.freeze({ wave: this.#wave, refill: null }) };

    const { ticks, from, to, added } = refill;
    const [sinking, all] = [toTicks(SINKING), toTicks(SINKING) + toTicks(RISING)];
    const isSinking = ticks < sinking;
    const objects = isSinking ? sink(from, ticks / sinking, Math.max(0, ticks - 1) / sinking) : rise(state, to, (ticks - sinking) / (all - sinking), Math.max(0, ticks - 1 - sinking) / (all - sinking));
    const holeAt = (tick: number): Hole => {
      const share = ease(clamp(tick / sinking));
      const { hole } = from;
      return Object.freeze({ x: mix(hole.x, to.x, share), z: mix(hole.z, to.z, share), radius: mix(hole.radius, 1, share) });
    };
    return {
      ...state,
      tick: this.#tick,
      hole: holeAt(ticks),
      previousHole: holeAt(ticks - 1),
      aim: to,
      objects: Object.freeze(objects),
      // The Targets of the next Wave are listed at once, and so is the time.
      targets: from.targets.map(({ kind, total }) => ({ kind, total, remaining: total })),
      timeLeft: (from.timeLeft ?? 0) + added,
      result: 'playing',
      stars: 0,
      score: this.#banked + state.score,
      people: isSinking ? from.people.map((person): Person => ({ ...person, previous: person, solidity: person.solidity * (1 - ticks / sinking) })) : [],
      // Nothing warns of, heats up or sprays what is no longer there.
      bell: state.bell && { ...state.bell, warning: 0, isOut: false },
      heated: [],
      sprinklers: state.sprinklers.map((sprinkler) => ({ ...sprinkler, isOn: false, gurgling: 0, jets: [] })),
      tide: state.tide && { ...state.tide, strength: 0, turning: 0 },
      cranes: from.cranes.map((crane, index) => restCrane(crane, this.#restingCranes?.[index] ?? crane, ticks / all, Math.max(0, ticks - 1) / all)),
      endless: Object.freeze({ wave: this.#wave, refill: Object.freeze({ added, share: ticks / all }) }),
    };
  }

  /** The nearest ground on which a hole of the starting size is clear of everything that is about to rise. */
  #findClearGround({ x: holeX, z: holeZ }: Hole): Drag {
    const { width, depth } = this.#level;
    const [furthestX, furthestZ] = [width / 2 - 1, depth / 2 - 1];
    const isClear = (point: Drag) =>
      Math.abs(point.x) <= furthestX &&
      Math.abs(point.z) <= furthestZ &&
      this.#walls.every((wall) => nearestTo(wall, point).away >= 1 && !crossesSolid(wall, { x: holeX, z: holeZ }, point)) &&
      this.#standing.every((spec) => groundTo(spec, point) >= 1 + GAP);
    for (let ring = 0; ring * RING < width + depth; ring += 1) {
      for (let way = 0; way < (ring === 0 ? 1 : WAYS); way += 1) {
        const [sin, cos] = sinCos((way * 360) / WAYS);
        const point = { x: holeX + cos * ring * RING, z: holeZ + sin * ring * RING };
        if (isClear(point)) return point;
      }
    }
    // A Level this full has no better place than the one where it starts.
    return NO_DRAG;
  }
}

function sink({ objects }: SimulationState, share: number, before: number): ObjectState[] {
  return objects.map((object) => lower(object, ease(share), ease(before)));
}

/** What is nearest to the hole rises first. */
function rise({ objects }: SimulationState, from: Drag, share: number, before: number): ObjectState[] {
  const distances = objects.map(({ position: [x, , z] }) => Math.sqrt((x - from.x) * (x - from.x) + (z - from.z) * (z - from.z)));
  const furthest = Math.max(1, ...distances);
  return objects.map((object, index) => {
    const depth = (at: number) => 1 - ease(clamp((at - (distances[index]! / furthest) * SPREAD) / (1 - SPREAD)));
    return lower(object, depth(share), depth(before));
  });
}

/** Steers a run of Endless, with a new Bot for each Wave. What it knew of the last one no longer holds. */
export class EndlessBot implements Pilot {
  readonly #level: LevelSpec;
  readonly #seed: number;
  #wave = 0;
  #bot: Bot | null = null;

  constructor(level: LevelSpec, seed: number) {
    this.#level = level;
    this.#seed = seed;
  }

  steer(state: SimulationState): Drag {
    const { wave, refill } = state.endless ?? { wave: 1, refill: null };
    if (refill) return NO_DRAG;
    if (!this.#bot || wave !== this.#wave) this.#bot = new Bot(this.#level, (this.#seed + wave) % 4_294_967_296);
    this.#wave = wave;
    return this.#bot.steer(state);
  }
}
