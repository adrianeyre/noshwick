import { dropsIn, fits, lyingSides } from './fit.ts';
import { Grid } from './grid.ts';
import { withoutPowerUps, type LevelSpec } from './level.ts';
import type { Result, Stars } from './objectives.ts';
import { longestSideEnds, massOf } from './objects.ts';
import { TICKS_PER_SECOND, toTicks, type Physics } from './physics.ts';
import { createRandom } from './random.ts';
import { Routes, type Hazard } from './routes.ts';
import { NO_DRAG, Simulation, type Drag, type ObjectState, type SimulationState } from './simulation.ts';
import { rotate } from './vector.ts';

/** Metres per second for each square root of a metre of radius: brisk, but slow enough for objects to fall. */
const SPEED = 5;
/** The same, while tipping an object in from its end. */
const TIPPING_SPEED = 3;
/** Seconds to wait over an object after reaching it, and then to leave it alone when it doesn't fall in. */
const PATIENCE = 1.5;
const GIVE_UP = 8;
/** The longest pause before going after another object, in seconds, and the largest miss, as a share of the radius. */
const SLOWEST_REACTION = 0.3;
const LARGEST_MISS = 0.15;
/** Seconds between looks at the way ahead in a Level with walls or things to avoid. */
const LOOK_AGAIN = 0.4;
/** How far from the rim the middle of something to avoid should stay, in metres. */
const CLEARANCE = 0.35;
/** How near the rim a person holds the hole up, in metres. */
const BESIDE = 0.6;
/** Metres that something goes down in one step while it is sinking into the hole. */
const SINKING = 0.005;
/** How near the middle of the hole must be able to get to an object to go after it, as a share of the hole's radius. */
const REACHABLE = 0.9;
/** How much better any Target is than an object that only gives mass. */
const TARGET_VALUE = 1e6;

interface Choice {
  readonly index: number;
  /** The first tick on which to move, and the one on which to give up. */
  readonly start: number;
  end: number;
  readonly miss: Drag;
  /** Whether the hole has yet to reach the end of an object that must be tipped in. */
  roundTheEnd: boolean;
}

/** What should not be swallowed now: bombs and, with Sorting, Targets that are out of turn. */
function isHazard({ phase, spec: { kind, pickup } }: ObjectState, { next, targets }: SimulationState): boolean {
  if (phase !== 'standing') return false;
  if (pickup) return pickup.type === 'bomb';
  return next !== null && kind !== next && targets.some((target) => target.kind === kind);
}

/** What is hot or about to be, with how far away the middle of the hole should stay. It is flashing and steaming, so a player sees it too. */
function findHeat({ heated, objects, hole }: SimulationState): readonly (Hazard & { readonly object: number })[] {
  return heated.flatMap(({ object, phase }) => {
    if (phase === 'cool') return [];
    const { spec, position: [x, , z] } = objects[object]!;
    const { length, across } = lyingSides(spec);
    return [{ object, x, z, reach: hole.radius + CLEARANCE + Math.sqrt(length * length + across * across) / 2 }];
  });
}

/** Whether something is hot, or can't be reached now without touching something that is. */
function isTooHot(index: number, { position: [x, , z] }: ObjectState, heat: ReturnType<typeof findHeat>): boolean {
  return heat.some((hot) => hot.object === index || distanceBetween(hot, { x, z }) < hot.reach);
}

/** Whether somebody stands at the hole's rim, and so may be in its way. */
function isHeldUp({ hole, people }: SimulationState): boolean {
  return people.some(({ position: [x, , z] }) => distanceBetween({ x, z }, hole) < hole.radius + BESIDE);
}

/** Whether something is worth more than its mass: a Target whose turn it is, or the key to a gate that is shut. */
function isWanted({ spec: { kind } }: ObjectState, { next, targets, gates }: SimulationState): boolean {
  if (gates.some(({ key, isOpen }) => key === kind && !isOpen)) return true;
  return next === null ? targets.some((target) => target.kind === kind) : kind === next;
}

/**
 * Whether a Target that is wanted can't be seen anywhere, which a player knows from the number that are left. It must
 * then be under one of the pieces of furniture that show a clue.
 */
function isTargetHidden({ next, targets, objects }: SimulationState): boolean {
  return targets.some(({ kind, remaining }) => {
    if (remaining === 0 || (next !== null && kind !== next)) return false;
    return remaining > objects.filter(({ phase, isHidden, isCarried, spec }) => spec.kind === kind && phase !== 'swallowed' && (!isHidden || isCarried)).length;
  });
}

/** The marked spot nearest to the hole where a crane is about to drop something, which is worth waiting for once there is nothing else to do. */
function findNextLoad({ cranes, hole }: SimulationState): Drag | undefined {
  return cranes.flatMap(({ mark }) => mark ?? []).toSorted((a, b) => distanceBetween(a, hole) - distanceBetween(b, hole))[0];
}

/**
 * Plays a Level as a player does: it sees only what is drawn, and all it can do is drag. The seed
 * decides its small mistakes, so that different seeds are different attempts. It goes around walls and whatever
 * should not be swallowed, and takes no notice of Power-ups.
 */
export class Bot {
  readonly #width: number;
  readonly #depth: number;
  readonly #grid: Grid;
  readonly #random: () => number;
  /** Where the drags so far have asked the hole to go. */
  #aim: Drag = NO_DRAG;
  #choice: Choice | null = null;
  #wanderTo: Drag = NO_DRAG;
  readonly #leftAlone = new Map<number, number>();
  /** The ways that lead from the hole, and the tick on which to look again. */
  #routes: Routes | null = null;
  #lookAt = 0;

  constructor({ width, depth }: Pick<LevelSpec, 'width' | 'depth'>, seed: number) {
    this.#width = width;
    this.#depth = depth;
    this.#grid = new Grid(width, depth);
    this.#random = createRandom(seed);
  }

  /** Decides how far to drag in the next step. */
  steer(state: SimulationState): Drag {
    const { tick, hole, objects } = state;
    this.#aim = state.aim;
    this.#look(state);
    const chosen = this.#choice && objects[this.#choice.index];
    // Waiting for a crowd to pass is no reason to give up.
    if (this.#choice && isHeldUp(state)) this.#choice.end += 1;
    // Nor is something tall that is still on its way down.
    if (this.#choice && chosen?.phase === 'standing' && chosen.previous.position[1] - chosen.position[1] > SINKING) this.#choice.end += 1;
    const heat = findHeat(state);
    // It can go back for it once everything there has cooled.
    if (this.#choice && chosen && isTooHot(this.#choice.index, chosen, heat)) this.#choice = null;
    if (this.#choice && tick > this.#choice.end) this.#leftAlone.set(this.#choice.index, tick + toTicks(GIVE_UP));
    if (!this.#choice || chosen?.phase !== 'standing' || tick > this.#choice.end) this.#choice = this.#choose(state, heat);

    const choice = this.#choice;
    // No faster than heavy items allow.
    const pace = Math.min(SPEED * Math.sqrt(hole.radius), state.topSpeed);
    if (!choice) {
      const mark = findNextLoad(state);
      return mark ? this.#dragTo(mark, pace, hole.radius) : this.#wander(pace, hole.radius);
    }
    if (tick < choice.start) return NO_DRAG;
    const object = objects[choice.index]!;
    if (choice.roundTheEnd) {
      const end = nearestEnd(object, this.#aim, hole.radius);
      const drag = this.#dragTo(end, pace, hole.radius);
      // A wall can keep the hole from the very end, and then as near as it gets has to do.
      const isThere = distanceBetween(end, this.#aim) < 0.1 || (this.#routes !== null && distanceBetween(this.#aim, hole) < 0.05 && !this.#routes.nearest(end, 0.3));
      if (isThere) choice.roundTheEnd = false;
      return drag;
    }
    const [x, , z] = object.position;
    const tipping = !dropsIn(object.spec, hole.radius);
    const speed = tipping ? Math.min(TIPPING_SPEED * Math.sqrt(hole.radius), state.topSpeed) : pace;
    return this.#dragTo({ x: x + choice.miss.x, z: z + choice.miss.z }, speed, hole.radius);
  }

  /** Picks the nearest Target that fits or, without one, whatever gives the most mass for the distance. */
  #choose(state: SimulationState, heat: ReturnType<typeof findHeat>): Choice | null {
    const { tick, hole, objects } = state;
    let best = 0;
    let index = -1;
    let away = 0;
    const clues = new Set(state.hiding.length > 0 && isTargetHidden(state) ? state.hiding : []);
    objects.forEach((object, candidate) => {
      if (object.phase !== 'standing' || object.isHidden || object.isCarried || object.spec.pickup || !fits(object.spec, hole.radius) || isHazard(object, state)) return;
      if ((this.#leftAlone.get(candidate) ?? 0) > tick || isTooHot(candidate, object, heat)) return;
      const [x, , z] = object.position;
      const distance = this.#routes ? this.#routes.nearest({ x, z }, hole.radius * REACHABLE)?.length : distanceBetween({ x, z }, hole);
      if (distance === undefined) return;
      const value = (isWanted(object, state) || clues.has(candidate) ? TARGET_VALUE : massOf(object.spec)) / (distance + hole.radius);
      if (value <= best) return;
      best = value;
      index = candidate;
      away = distance;
    });
    if (index < 0) return null;

    const { spec } = objects[index]!;
    const tipping = !dropsIn(spec, hole.radius);
    const journey = away + (tipping ? 2 * (lyingSides(spec).length + hole.radius) : 0);
    const seconds = journey / Math.min((tipping ? TIPPING_SPEED : SPEED) * Math.sqrt(hole.radius), state.topSpeed) + PATIENCE;
    const start = tick + toTicks(this.#random() * SLOWEST_REACTION);
    const miss = () => (this.#random() * 2 - 1) * LARGEST_MISS * hole.radius;
    return { index, start, end: start + toTicks(seconds), miss: { x: miss(), z: miss() }, roundTheEnd: tipping };
  }

  /** Finds the ways between walls and around hazards. Without either, every way is a straight line. */
  #look(state: SimulationState): void {
    const { tick, hole, objects, solids } = state;
    if (tick < this.#lookAt) return;
    this.#lookAt = tick + toTicks(LOOK_AGAIN);
    const bombs: Hazard[] = objects.filter((object) => isHazard(object, state)).map(({ position: [x, , z] }) => ({ x, z, reach: hole.radius + CLEARANCE }));
    const hazards = [...bombs, ...findHeat(state)];
    this.#routes = solids.length > 0 || hazards.length > 0 ? new Routes(this.#grid, hole, hole.radius, solids, hazards) : null;
  }

  /** With nothing to go after, keeps moving, as a player who is looking around would. */
  #wander(pace: number, radius: number): Drag {
    if (distanceBetween(this.#wanderTo, this.#aim) < 0.1) {
      const anywhere = (side: number) => (this.#random() - 0.5) * (side - 2 * radius);
      this.#wanderTo = { x: anywhere(this.#width), z: anywhere(this.#depth) };
    }
    return this.#dragTo(this.#wanderTo, pace, radius);
  }

  #dragTo(to: Drag, speed: number, radius: number): Drag {
    // The hole stops at the edge of the Level, so there is no use in dragging it further.
    const within = (value: number, side: number) => Math.min(side / 2 - radius, Math.max(radius - side / 2, value));
    const from = this.#aim;
    const goal = this.#findWay({ x: within(to.x, this.#width), z: within(to.z, this.#depth) }, radius);
    const distance = distanceBetween(goal, from);
    const share = distance === 0 ? 0 : Math.min(1, speed / TICKS_PER_SECOND / distance);
    const drag = { x: (goal.x - from.x) * share, z: (goal.z - from.z) * share };
    this.#aim = { x: from.x + drag.x, z: from.z + drag.z };
    return drag;
  }

  /** Where to go next on the way to a spot. That is the spot itself, unless something is in the way. */
  #findWay(to: Drag, radius: number): Drag {
    const spot = this.#routes?.nearest(to, radius);
    if (!this.#routes || !spot) return to;
    const next = this.#routes.towards(spot.index);
    // The spots are on a grid, so the last part of the way is to the place itself.
    return distanceBetween(next, to) < Math.max(0.5, radius * REACHABLE) ? to : next;
  }
}

function distanceBetween(a: Drag, b: Drag): number {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dz * dz);
}

/** A point just beyond whichever end of an object's longest side is nearer. */
function nearestEnd({ spec, position, rotation }: ObjectState, from: Drag, radius: number): Drag {
  const [first] = longestSideEnds(spec);
  const [x, , z] = rotate(first, rotation);
  const length = Math.sqrt(x * x + z * z) || 1;
  const beyond = (lyingSides(spec).length / 2 + radius) / length;
  const ends = [beyond, -beyond].map((scale) => ({ x: position[0] + x * scale, z: position[2] + z * scale }));
  return ends.toSorted((a, b) => distanceBetween(a, from) - distanceBetween(b, from))[0]!;
}

export interface BotRun {
  /** Playing the Level again with this seed repeats the run exactly. */
  readonly seed: number;
  readonly result: Exclude<Result, 'playing'>;
  /** Seconds. */
  readonly timeLeft: number;
  readonly stars: Stars;
  /** The Tier that the hole had reached by the end, from 1. */
  readonly tier: number;
  /** Whether it cleared the Level with enough time left to count. */
  readonly counts: boolean;
}

export interface BotReport {
  readonly runs: readonly BotRun[];
  /** Whether enough runs count to prove that the Level can be beaten. */
  readonly passed: boolean;
}

export const BOT_RUNS = 5;
export const RUNS_NEEDED = 4;
/** Share of the time limit that must be left for a clear to count. */
export const TIME_NEEDED = 0.1;

/** Plays a Level once, without its Power-ups. One seed decides both the Level's randomness and the Bot's. */
export function runBot(physics: Physics, original: LevelSpec, seed: number): BotRun {
  const level = withoutPowerUps(original);
  const simulation = new Simulation(physics, level, seed);
  const bot = new Bot(level, seed);
  while (simulation.state.result === 'playing') simulation.step(bot.steer(simulation.state));
  const { result, stars, tier } = simulation.state;
  // Only Relaxed Mode has no timer, and the Bot never uses it.
  const timeLeft = simulation.state.timeLeft ?? 0;
  simulation.free();
  const cleared = result === 'cleared';
  // Both sides in whole steps, so that a result exactly on the threshold counts.
  const counts = cleared && toTicks(timeLeft) >= toTicks(level.timeLimit) * TIME_NEEDED;
  return { seed, result: cleared ? 'cleared' : 'failed', timeLeft, stars, tier, counts };
}

/** The five seeds in a row that prove a Level, starting from its own. */
export function botSeeds(firstSeed: number): number[] {
  return Array.from({ length: BOT_RUNS }, (_, index) => (firstSeed + index) % 4_294_967_296);
}

/** Whether enough runs count to prove that a Level can be beaten. */
export function provesLevel(runs: readonly BotRun[]): boolean {
  return runs.filter(({ counts }) => counts).length >= RUNS_NEEDED;
}

/** Plays a Level with five seeds in a row, starting from the one given. `onRun` hears of each run as it ends. */
export function proveLevel(physics: Physics, level: LevelSpec, firstSeed: number, onRun: (run: BotRun) => void = () => {}): BotReport {
  const runs = botSeeds(firstSeed).map((seed) => {
    const run = runBot(physics, level, seed);
    onRun(run);
    return run;
  });
  return { runs, passed: provesLevel(runs) };
}
