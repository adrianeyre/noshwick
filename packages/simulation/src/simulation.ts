import type { Collider, RigidBody, World } from '@dimforge/rapier3d-compat';
import { fits, lyingSides } from './fit.ts';
import { Ground, OBJECT_GROUPS } from './ground.ts';
import { Growth } from './growth.ts';
import { checkLevel, checkPlacement, objectMargin, widestHole, type LevelSpec } from './level.ts';
import { findLoads } from './mechanics/crane-loads.ts';
import { findHidden } from './mechanics/hiding.ts';
import { startMechanic } from './mechanics/index.ts';
import type { BeltState, GhostState, BellState, CraneState, HeatedObject, HeldObject, HiddenObject, Moment, MovableObject, Person, RunningMechanic, Sprinkler, TideState, WavesState } from './mechanics/mechanic.ts';
import { sprinklersOf } from './mechanics/sprinkler-check.ts';
import { pullToHole } from './magnet.ts';
import { Objectives, type Result, type Stars, type TargetCount } from './objectives.ts';
import { boundingRadius, halfExtent, longestSideEnds, massOf, placeObject, toPickupObject, type ObjectSpec } from './objects.ts';
import { toSolid } from './obstacles.ts';
import { STEP, toTicks, type Physics } from './physics.ts';
import { Effects, type ActiveEffect } from './power-ups.ts';
import { createRandom } from './random.ts';
import { roomsOf } from './rooms.ts';
import { Scoring, type Combo } from './scoring.ts';
import { crossesSolid, keepOut, slideAlong, type Solid } from './solid.ts';
import { Load, type LoadState } from './special-rules.ts';
import { rotate, sinCos, type Quat, type Vec3 } from './vector.ts';

/** Metres per second squared. Stronger than real gravity, so that objects drop in briskly. */
const GRAVITY = 20;
/**
 * An object that reaches further than this from its middle falls more slowly, in proportion, so that a
 * Landmark goes down heavily instead of vanishing. In metres.
 */
const TOWERING = 2.5;
/** Extra downward force on the end of an object over the hole, as a multiple of its weight. */
const PULL = 0.75;
/** Something this far above the ground stands on something else, so it isn't pulled into the hole. In metres. */
const PULL_HEIGHT = 0.3;
/** Seconds the hole takes to cover most of the distance to where it was dragged. */
const STEERING_EASING = 0.1;
/** How quickly a slide dies away beside how soon the hole turns. At 2 it would never go past where it was steered. */
const SLIDING = 1.15;
/** Top speed of a hole with a radius of 1 m, in metres per second. */
const TOP_SPEED = 7;
/**
 * How quickly rolling slows a cylinder's surface, in metres per second squared. Without it, one lying
 * on flat ground slowly rolls away by itself, because physics never balances its edges exactly.
 */
const ROLLING_RESISTANCE = 0.5;
/** How much two surfaces grip each other, as a share of the weight that presses them together. */
const FRICTION = 0.5;
/** How far an object's centre sinks into the opening before nothing can hold it, in metres. */
const TIPPING_DEPTH = 0.05;
/** An object hangs in the opening once part of it is this far below the ground, in metres. */
const HANGING_DEPTH = 0.1;
/** Seconds for which friction can hold an object that hangs in the opening. */
const HANGING_SECONDS = 1;
/** How strongly something as big as a building swings back upright, in radians per second squared. */
const RIGHTING = 20;
/**
 * Something massive that fits slides to the middle of the hole once its own middle is this near, as a share of the
 * hole's radius: at most this fast, in metres per second. The last number is how quickly it closes both the
 * distance and its lean, as a share of what is left in each second.
 */
const SETTLING_REACH = 0.4;
const SETTLING_SPEED = 3;
const SETTLING_EASE = 6;
/** The fastest that the moving rim can lift an object, in metres per second, so that it never throws one. */
const FASTEST_LIFT = 1;
/** How far below the ground the whole of an object is when it counts as swallowed, in metres. */
const SWALLOW_DEPTH = 0.5;
/** While heavy items slow the hole, how many seconds of movement it can be asked for at once, so that it still turns when asked. */
const SLOWED_LEAD = 0.6;
/** How far above its place an object is tested for room there, so that the ground doesn't count, in metres. */
const TOUCHING = 0.01;
/** Seconds before a Target that was swallowed out of turn comes back. */
const RETURN_SECONDS = 1;
/** Clear ground between the rim and a Target that comes back, in metres. */
const RETURN_GAP = 1;
/** Where one is put if its own place isn't clear: around it in rings this far apart, in metres, trying so many places in each. */
const RETURN_RING = 0.75;
const RETURN_RINGS = 24;
const RETURN_WAYS = 16;
/** Metres per second at which something leaps out from under furniture, and the shortest and longest leap in seconds. */
const LEAP_SPEED = 7;
const SHORTEST_LEAP = 0.35;
const LONGEST_LEAP = 0.9;
/** How high it leaps, in metres, and by how much more for each metre that it goes. */
const LEAP_HEIGHT = 0.7;
const LEAP_RISE = 0.18;

/** The fastest that a hole of this radius moves, in metres per second. It rises with the square root of the radius. */
export function topSpeed(radius: number): number {
  return TOP_SPEED * Math.sqrt(radius);
}

/** How far the hole was dragged since the last step, in metres along the ground. */
export interface Drag {
  readonly x: number;
  readonly z: number;
}

export const NO_DRAG: Drag = { x: 0, z: 0 };

export interface Hole {
  /** Centre on the ground, in metres. */
  readonly x: number;
  readonly z: number;
  readonly radius: number;
}

export interface Pose {
  readonly position: Vec3;
  readonly rotation: Quat;
}

export interface ObjectState extends Pose {
  readonly spec: ObjectSpec;
  /** Where it was one step earlier, for drawing between steps. */
  readonly previous: Pose;
  readonly phase: 'standing' | 'falling' | 'swallowed';
  /** Whether it was swallowed out of turn, with Sorting, and so will soon stand in the Level again. */
  readonly returns: boolean;
  /** Whether furniture hides it or a crane has yet to pick it up, so that it can be neither seen nor swallowed yet. */
  readonly isHidden: boolean;
  /** Whether it is a load that a crane has yet to let go of. */
  readonly isCarried: boolean;
}

/** A gate, for drawing. */
export interface Gate {
  /** Its place in the Level's list of obstacles. */
  readonly index: number;
  readonly key: string;
  readonly isOpen: boolean;
}

/** Everything needed to draw one moment of the game. It is a copy, so nothing done to it affects play. */
export interface SimulationState {
  /** Steps played so far. */
  readonly tick: number;
  readonly hole: Hole;
  /** The hole one step earlier, for drawing between steps. */
  readonly previousHole: Hole;
  /** In the order of the Level's objects, including those already swallowed. */
  readonly objects: readonly ObjectState[];
  /** The places in that list of the furniture that still hides something. */
  readonly hiding: readonly number[];
  /** From 1. */
  readonly tier: number;
  readonly tiers: number;
  /** How full the growth meter is, from 0 to 1. */
  readonly meter: number;
  /** Seconds until a Shrink ends, or 0. */
  readonly shrinkLeft: number;
  readonly targets: readonly TargetCount[];
  /** Seconds, or null in Relaxed Mode. */
  readonly timeLeft: number | null;
  readonly result: Result;
  /** None until the Level is cleared. */
  readonly stars: Stars;
  readonly score: number;
  readonly combo: Combo;
  /** Where the hole has been asked to go, which it eases towards. */
  readonly aim: Drag;
  /** The hole's top speed at the moment, in metres per second. */
  readonly topSpeed: number;
  /** The walls and shut gates that nothing can pass. */
  readonly solids: readonly Solid[];
  readonly gates: readonly Gate[];
  /** The Power-ups that are working. */
  readonly effects: readonly ActiveEffect[];
  readonly load: LoadState;
  /** With Sorting, the only kind of Target that may be swallowed now. Null without it, or once none is left. */
  readonly next: string | null;
  /** Targets swallowed out of turn so far. */
  readonly mistakes: number;
  /** Everyone who is outside at the moment. */
  readonly people: readonly Person[];
  /** The Level's bell, or null if it has none. */
  readonly bell: BellState | null;
  /** Everything that heats up and cools down, apart from what is falling in or swallowed. */
  readonly heated: readonly HeatedObject[];
  /** Everything that sprays water, apart from what is falling in or swallowed. */
  readonly sprinklers: readonly Sprinkler[];
  /** The Level's tide, or null if it has none. */
  readonly tide: TideState | null;
  /** The Level's waves, or null if it has none. */
  readonly waves: WavesState | null;
  /** The ghosts that move furniture. */
  readonly ghosts: readonly GhostState[];
  /** The belts that a switch turns round. */
  readonly belts: readonly BeltState[];
  /** Whether the hole is on ice, where it slides. */
  readonly isSliding: boolean;
  /** How often something hot has Shrunk the hole so far. */
  readonly burns: number;
  /** The cranes that bring loads, from the first step. */
  readonly cranes: readonly CraneState[];
  /** How a run of Endless is going, or null while a Level is played. */
  readonly endless: EndlessState | null;
}

/** What a run of Endless adds to a moment of play. */
export interface EndlessState {
  /** From 1. It goes up as soon as a Wave's Targets are cleared. */
  readonly wave: number;
  /** While the World refills, which stops the timer: the seconds just added, and how much of it is over, from 0 to 1. */
  readonly refill: { readonly added: number; readonly share: number } | null;
}

/** How a play begins, when it isn't as usual. */
export interface Beginning {
  /** Where the hole is. In the middle unless given. */
  readonly at?: Drag;
  /** Whether the timer runs at once, instead of waiting for the first drag. */
  readonly started?: boolean;
  /** Whether it is in Relaxed Mode, which has no timer. */
  readonly relaxed?: boolean;
}

/** Something on its way through the air, out from under furniture or off the hole's rim. */
interface Leap {
  readonly from: Vec3;
  readonly to: Vec3;
  /** Steps so far, and in all. */
  ticks: number;
  readonly length: number;
}

interface TrackedObject {
  readonly body: RigidBody;
  readonly collider: Collider;
  readonly reach: number;
  /** Metres per second squared. */
  readonly gravity: number;
  readonly ends: readonly [Vec3, Vec3];
  /** Whether it is as big as a building, which goes down upright and never topples. */
  readonly massive: boolean;
  /** The way that points up as it stands in the Level, in its own axes. */
  readonly top: Vec3;
  near: boolean;
  /** Steps for which part of it has hung into the opening. */
  hanging: number;
  /** Metres per second that Mechanics move the floor under it in this step, or null if it is still. */
  floor: { readonly x: number; readonly z: number } | null;
  /** Whether a Mechanic keeps it on solid ground in this step, however near the hole is. */
  ignoresHole: boolean;
  /** Whether it has friction. */
  grips: boolean;
  /** Where it started, for one that comes back. */
  readonly home: Pose;
  /** Steps until it comes back, or null if it won't. */
  returnsIn: number | null;
  /** The furniture that hides it, or null. */
  cover: TrackedObject | null;
  /** Whether a crane has yet to let go of it. */
  isHeld: boolean;
  leap: Leap | null;
  /** Frozen, and replaced when it changes, so it can be handed out for drawing. */
  state: ObjectState;
}

const clamp = (value: number, limit: number) => Math.min(limit, Math.max(-limit, value));

/** Slows a cylinder's spin about its own axis. Tipping turns it about another axis, so that is unaffected. */
function resistRolling(body: RigidBody, { spec, rotation }: ObjectState): void {
  const [ax, ay, az] = rotate([0, 1, 0], rotation);
  const { x, y, z } = body.angvel();
  const spin = x * ax + y * ay + z * az;
  const slowing = (ROLLING_RESISTANCE * STEP) / (spec.size[0] / 2);
  const change = -clamp(spin, slowing);
  body.setAngvel({ x: x + ax * change, y: y + ay * change, z: z + az * change }, false);
}

/** Whether physics leaves an object out for now, because it is hidden, carried or leaping. */
const isApart = ({ cover, isHeld, leap }: TrackedObject) => cover !== null || isHeld || leap !== null;

interface TrackedGate {
  readonly index: number;
  readonly key: string;
  readonly solid: Solid;
  /** Null once it is open. */
  collider: Collider | null;
}

/** Gives an object friction unless it is on a moving floor or has hung in the opening for too long. */
function updateGrip(object: TrackedObject): void {
  const grips = object.floor === null && object.hanging < toTicks(HANGING_SECONDS);
  if (grips === object.grips) return;
  object.grips = grips;
  object.collider.setFriction(grips ? FRICTION : 0);
}

/** Lets a Mechanic move an object without giving it the physics body. */
class Movable implements MovableObject {
  readonly #object: TrackedObject;
  readonly index: number;
  readonly hop: MovableObject['hop'];

  constructor(object: TrackedObject, index: number, hop: MovableObject['hop']) {
    this.#object = object;
    this.index = index;
    this.hop = hop;
  }

  get state(): ObjectState {
    return this.#object.state;
  }

  carry(x: number, z: number): void {
    const floor = this.#object.floor ?? { x: 0, z: 0 };
    this.#object.floor = { x: floor.x + x, z: floor.z + z };
  }

  push(x: number, z: number): void {
    const { body } = this.#object;
    const mass = body.mass();
    body.applyImpulse({ x: x * mass, y: 0, z: z * mass }, true);
  }

  turn(speed: number): void {
    const { body } = this.#object;
    const { x, z } = body.angvel();
    body.setAngvel({ x, y: (speed * Math.PI) / 180, z }, true);
  }

  right(speed: number): void {
    const { body, top, state } = this.#object;
    const [x, , z] = rotate(top, state.rotation);
    const leaning = Math.sqrt(x * x + z * z);
    // Exactly upside down, it can go either way.
    const [axisX, axisZ] = leaning < 0.01 ? [1, 0] : [-z / leaning, x / leaning];
    const spin = (speed * Math.PI) / 180;
    body.setAngvel({ x: axisX * spin, y: 0, z: axisZ * spin }, true);
  }

  sleep(): void {
    this.#object.body.sleep();
  }

  ignoreHole(): void {
    this.#object.ignoresHole = true;
  }
}

/** One play of a Level. The same Level, seed and drags always give the same result. */
export class Simulation {
  readonly #level: LevelSpec;
  readonly #world: World;
  readonly #ground: Ground;
  /** Where objects are kept. */
  readonly #area: Moment['area'];
  readonly #objects: readonly TrackedObject[];
  readonly #mechanics: readonly RunningMechanic[];
  /** The kinds that water never moves. */
  readonly #fixed: ReadonlySet<string>;
  readonly #movable: readonly { readonly object: TrackedObject; readonly movable: MovableObject }[];
  /** What is still beneath furniture. */
  #hidden: readonly (HiddenObject & { readonly object: TrackedObject })[];
  /** What cranes have yet to let go of. */
  #held: readonly HeldObject[];
  readonly #growth: Growth;
  readonly #objectives: Objectives;
  readonly #scoring = new Scoring();
  readonly #effects = new Effects();
  readonly #load: Load;
  readonly #gates: readonly TrackedGate[];
  readonly #walls: readonly Solid[];
  /** The walls and the gates that are shut. */
  #solids: readonly Solid[];
  /** What was swallowed in this step, before it is counted. */
  #fallen: TrackedObject[] = [];
  #mistakes = 0;
  #hole: Hole;
  #previousHole: Hole;
  #aim = { x: 0, z: 0 };
  #tick = 0;
  /** Whether a Magnet moved the floor in the step before, which must then be stilled. */
  #wasPulling = false;
  #started = false;
  #state: SimulationState | null = null;

  constructor(physics: Physics, level: LevelSpec, seed: number, { at = NO_DRAG, started = false, relaxed = false }: Beginning = {}) {
    checkLevel(level);
    const random = createRandom(seed);
    const { obstacles = [], powerUps = [], specialRules = [] } = level;
    const bombs = obstacles.filter((item) => item.type === 'bomb');
    const specs = [...level.objects, ...[...bombs, ...powerUps].map(toPickupObject)];
    const placements = specs.map((spec) => {
      const placement = placeObject(spec, random);
      checkPlacement(level, spec, placement);
      return { spec, placement };
    });

    this.#level = level;
    this.#growth = new Growth(level.tierMass);
    this.#objectives = new Objectives(
      relaxed ? null : level.timeLimit,
      level.targets,
      level.objects.map(({ kind }) => kind),
      specialRules.find((rule) => rule.type === 'sorting')?.penalty,
    );
    this.#load = new Load(
      obstacles.filter((item) => item.type === 'heavy'),
      specialRules.find((rule) => rule.type === 'weight')?.limit ?? null,
    );
    this.#hole = Object.freeze({ x: at.x, z: at.z, radius: this.#growth.radius });
    this.#previousHole = this.#hole;
    this.#aim = { x: at.x, z: at.z };
    this.#started = started;

    this.#world = new physics.World({ x: 0, y: -GRAVITY, z: 0 });
    this.#world.timestep = STEP;
    const margin = objectMargin(level);
    this.#area = Object.freeze({ halfWidth: level.width / 2 - margin, halfDepth: level.depth / 2 - margin, margin });
    this.#ground = new Ground(physics, this.#world, {
      ...this.#area,
      largestObject: specs.reduce((largest, spec) => Math.max(largest, boundingRadius(spec)), 0),
      widestHole: widestHole(level) / 2,
    });
    this.#ground.openAt(at.x, at.z, this.#hole.radius);
    this.#walls = obstacles.flatMap((item) => (item.type === 'wall' ? [toSolid(item)] : []));
    for (const wall of this.#walls) this.#ground.addWall(wall);
    this.#gates = obstacles.flatMap((item, index) => {
      if (item.type !== 'gate') return [];
      const solid = toSolid(item);
      return [{ index, key: item.key, solid, collider: this.#ground.addWall(solid) }];
    });
    this.#solids = this.#listSolids();
    this.#objects = placements.map(({ spec, placement: { position, rotation } }) => {
      const body = this.#world.createRigidBody(
        physics.RigidBodyDesc.dynamic()
          .setTranslation(...position)
          .setRotation({ x: rotation[0], y: rotation[1], z: rotation[2], w: rotation[3] })
          .setAngularDamping(0.5),
      );
      const reach = boundingRadius(spec);
      const heaviness = Math.min(1, TOWERING / reach);
      body.setGravityScale(heaviness, false);
      const [width, height, depth] = spec.size;
      const shape =
        spec.shape === 'sphere'
          ? physics.ColliderDesc.ball(width / 2)
          : spec.shape === 'cylinder'
            ? physics.ColliderDesc.cylinder(height / 2, width / 2)
            : physics.ColliderDesc.cuboid(width / 2, height / 2, depth / 2);
      const collider = this.#world.createCollider(
        shape
          .setFriction(FRICTION)
          // The lower friction of two surfaces applies, so one without any always slides.
          .setFrictionCombineRule(physics.CoefficientCombineRule.Min)
          .setRestitution(0)
          .setCollisionGroups(OBJECT_GROUPS.onGround),
        body,
      );
      const pose = freezePose(position, rotation);
      return {
        body,
        collider,
        reach,
        gravity: GRAVITY * heaviness,
        ends: longestSideEnds(spec),
        massive: reach > TOWERING && lyingSides(spec).across > TOWERING,
        top: rotate([0, 1, 0], [-rotation[0], -rotation[1], -rotation[2], rotation[3]]),
        near: false,
        hanging: 0,
        floor: null,
        ignoresHole: false,
        grips: true,
        home: pose,
        returnsIn: null,
        cover: null,
        isHeld: false,
        leap: null,
        state: Object.freeze({ spec, ...pose, previous: pose, phase: 'standing' as const, returns: false, isHidden: false, isCarried: false }),
      };
    });
    if (relaxed) this.#takeFreezesAway();
    this.#movable = this.#objects.map((object, index) => ({ object, movable: new Movable(object, index, (gap, way) => this.#hopAside(object, gap, way)) }));
    this.#hidden = [...findHidden(level.objects, level.mechanics)].map(([index, over]) => this.#hideUnder(this.#objects[index]!, this.#objects[over]!));
    this.#held = [...findLoads(level.objects, level.mechanics)].filter((index) => this.#objects[index]!.cover === null).map((index) => this.#hang(index));
    this.#fixed = sprinklersOf(level.mechanics);
    // Each Mechanic has its own stream, so that how much one uses never changes another.
    const { mechanics = [] } = level;
    this.#mechanics = mechanics.map((settings) => startMechanic(settings, createRandom(random() * 4_294_967_296), mechanics, level));
  }

  /** The current moment. Reading it, or keeping it, never changes the simulation. */
  get state(): SimulationState {
    this.#state ??= Object.freeze({
      tick: this.#tick,
      hole: this.#hole,
      previousHole: this.#previousHole,
      objects: Object.freeze(this.#objects.map(({ state }) => state)),
      hiding: this.#listHiding(),
      tier: this.#growth.tier,
      tiers: this.#growth.tiers,
      meter: this.#growth.meter,
      shrinkLeft: this.#growth.shrinkLeft,
      targets: this.#objectives.targets,
      timeLeft: this.#objectives.timeLeft,
      result: this.#objectives.result,
      stars: this.#objectives.stars,
      score: this.#scoring.score,
      combo: this.#scoring.combo,
      aim: this.#aim,
      topSpeed: this.#topSpeed,
      solids: this.#solids,
      gates: Object.freeze(this.#gates.map(({ index, key, collider }) => Object.freeze({ index, key, isOpen: collider === null }))),
      effects: this.#effects.active,
      load: this.#load.state,
      next: this.#objectives.next,
      mistakes: this.#mistakes,
      people: Object.freeze(this.#mechanics.flatMap(({ people }) => people ?? [])),
      bell: this.#mechanics.find(({ bell }) => bell)?.bell ?? null,
      heated: Object.freeze(this.#mechanics.flatMap(({ heated }) => heated ?? [])),
      sprinklers: Object.freeze(this.#mechanics.flatMap(({ sprinklers }) => sprinklers ?? [])),
      tide: this.#mechanics.find(({ tide }) => tide)?.tide ?? null,
      waves: this.#mechanics.find(({ waves }) => waves)?.waves ?? null,
      ghosts: Object.freeze(this.#mechanics.flatMap(({ ghosts }) => ghosts ?? [])),
      belts: Object.freeze(this.#mechanics.flatMap(({ belt }) => belt ?? [])),
      isSliding: this.#gripAt(this.#hole) !== null,
      burns: this.#mechanics.reduce((sum, { burns = 0 }) => sum + burns, 0),
      cranes: Object.freeze(this.#mechanics.flatMap(({ crane }) => crane ?? [])),
      endless: null,
    });
    return this.#state;
  }

  /**
   * Advances the Level by one sixtieth of a second. The timer starts with the first drag.
   * Once the Level is cleared or failed, nothing moves any more.
   */
  step(drag: Drag = NO_DRAG): void {
    if (this.#objectives.result !== 'playing') return;
    if (drag.x !== 0 || drag.z !== 0) this.#started = true;
    this.#state = null;
    this.#tick += 1;

    const hasWalls = this.#walls.length > 0;
    this.#growth.tick(this.#effects.widening, hasWalls ? (tier) => roomsOf(this.#level).isOpen(tier, this.#hole) : undefined);
    this.#load.tick();
    this.#scoring.startStep();
    this.#moveHole(drag);
    this.#runMechanics();
    for (const object of this.#objects) if (!isApart(object)) this.#prepare(object);
    this.#world.step();
    for (const object of this.#objects) {
      if (object.leap) this.#carryOn(object, object.leap);
      else if (!isApart(object)) this.#update(object);
    }
    this.#countFallen();
    for (const object of this.#objects) if (object.returnsIn !== null) this.#bringBack(object);
    this.#objectives.endStep(this.#started && !this.#effects.has('freeze'));
    this.#effects.endStep();
  }

  /** Shrinks the hole for some seconds. For hazards in this package: the web app only steers. */
  shrink(scale: number, seconds: number): void {
    this.#growth.shrink(scale, seconds);
    this.#state = null;
  }

  /** How many objects physics is moving at the moment. The rest are asleep, and cost next to nothing. */
  get awake(): number {
    return this.#objects.filter(({ body, state }) => state.phase !== 'swallowed' && body.isEnabled() && !body.isSleeping()).length;
  }

  /** Releases the physics engine's memory. The simulation can't be used afterwards. */
  free(): void {
    this.#world.free();
  }

  get #topSpeed(): number {
    return topSpeed(this.#growth.radius) * this.#load.state.speed;
  }

  #listSolids(): readonly Solid[] {
    return Object.freeze([...this.#walls, ...this.#gates.flatMap(({ solid, collider }) => (collider ? [solid] : []))]);
  }

  /** How soon the hole goes where it is steered on whatever it slides on there, or null if it doesn't. */
  #gripAt({ x, z }: Hole): number | null {
    let least: number | null = null;
    for (const mechanic of this.#mechanics) {
      const grip = mechanic.gripAt?.(x, z) ?? null;
      if (grip !== null && (least === null || grip < least)) least = grip;
    }
    return least;
  }

  /** Eases the hole towards where it was dragged, with its whole rim within the edge of the Level and out of the walls. */
  #moveHole(drag: Drag): void {
    const { x, z } = this.#hole;
    const { radius } = this.#growth;
    const furthestX = this.#level.width / 2 - radius;
    const furthestZ = this.#level.depth / 2 - radius;
    this.#aim = { x: clamp(this.#aim.x + drag.x, furthestX), z: clamp(this.#aim.z + drag.z, furthestZ) };

    const share = STEP / (STEERING_EASING + STEP);
    let dx = (this.#aim.x - x) * share;
    let dz = (this.#aim.z - z) * share;
    const grip = this.#gripAt(this.#hole);
    if (grip !== null) {
      // On ice it keeps most of its speed, so it goes past where it was steered and comes back.
      const last = this.#previousHole;
      const slow = 1 - SLIDING * grip * STEP;
      dx = (x - last.x) * slow + (this.#aim.x - x) * grip * grip * STEP * STEP;
      dz = (z - last.z) * slow + (this.#aim.z - z) * grip * grip * STEP * STEP;
    }
    const distance = Math.sqrt(dx * dx + dz * dz);
    const speed = this.#topSpeed;
    const furthest = speed * STEP;
    if (distance > furthest) {
      dx *= furthest / distance;
      dz *= furthest / distance;
    }

    this.#previousHole = this.#hole;
    // A hole that widens beside the edge is pushed away from it at once.
    const wanted = { x: clamp(x + dx, furthestX), z: clamp(z + dz, furthestZ), radius };
    const people = this.#mechanics.flatMap(({ inTheWay }) => inTheWay ?? []);
    const solids = people.length > 0 ? [...this.#solids, ...people] : this.#solids;
    this.#hole = Object.freeze(solids.length > 0 ? this.#keepOutOf(solids, wanted) : wanted);
    this.#ground.openAt(this.#hole.x, this.#hole.z, this.#hole.radius);
    if (this.#load.state.count > 0) this.#limitAim(speed * SLOWED_LEAD);
  }

  /** Where the hole can be, as near as possible to where it would go without walls and people. */
  #keepOutOf(solids: readonly Solid[], { x, z, radius }: Hole): Hole {
    const { width, depth } = this.#level;
    const last = this.#previousHole;
    let kept = keepOut({ x, z }, radius, solids, width / 2 - radius, depth / 2 - radius);
    if (!kept && radius > last.radius) {
      // Too narrow here to widen. The hole can still go back the way it came.
      this.#growth.stayAt(last.radius);
      kept = keepOut({ x, z }, last.radius, solids, width / 2 - last.radius, depth / 2 - last.radius);
    }
    if (!kept) return last;
    // What was dragged into a wall is forgotten, as at the edge, so that dragging away from it works at once.
    const { x: offX, z: offZ } = slideAlong({ x: this.#aim.x - kept.x, z: this.#aim.z - kept.z }, kept.pushes);
    if (kept.pushes.length > 0) this.#aim = { x: kept.x + offX, z: kept.z + offZ };
    return { x: kept.x, z: kept.z, radius: this.#growth.radius };
  }

  /** Forgets whatever was dragged beyond some metres from the hole. */
  #limitAim(most: number): void {
    const dx = this.#aim.x - this.#hole.x;
    const dz = this.#aim.z - this.#hole.z;
    const share = most / Math.max(most, Math.sqrt(dx * dx + dz * dz));
    this.#aim = { x: this.#hole.x + dx * share, z: this.#hole.z + dz * share };
  }

  #runMechanics(): void {
    const isPulling = this.#effects.has('magnet');
    if (this.#mechanics.length === 0 && !isPulling && !this.#wasPulling) return;
    this.#wasPulling = isPulling;
    for (const object of this.#objects) {
      object.floor = null;
      object.ignoresHole = false;
    }
    const moment: Moment = {
      hole: this.#hole,
      objects: this.#movable.filter(({ object }) => object.state.phase === 'standing' && !isApart(object)).map(({ movable }) => movable),
      hidden: this.#hidden,
      held: this.#held,
      area: this.#area,
      started: this.#started,
      solids: this.#solids,
      fixed: this.#fixed,
      shrink: (scale, seconds) => this.shrink(scale, seconds),
    };
    for (const mechanic of this.#mechanics) mechanic.step(moment);
    if (isPulling) pullToHole(moment, ({ kind }) => this.#objectives.isInTurn(kind));
    for (const object of this.#objects) if (object.state.phase !== 'swallowed' && !isApart(object)) this.#moveFloor(object);
  }

  /**
   * Grips an object on a moving floor. The ground itself never moves, so the object's own friction is
   * turned off meanwhile, or it would hold the object back.
   */
  #moveFloor(object: TrackedObject): void {
    const { body, floor } = object;
    updateGrip(object);
    if (!floor) return;
    const { x, z } = body.linvel();
    let dx = floor.x - x;
    let dz = floor.z - z;
    const change = Math.sqrt(dx * dx + dz * dz);
    const most = FRICTION * object.gravity * STEP;
    if (change > most) {
      dx *= most / change;
      dz *= most / change;
    }
    const mass = body.mass();
    body.applyImpulse({ x: dx * mass, y: 0, z: dz * mass }, true);
  }

  /** Chooses what the object collides with, and pulls down an end that hangs over the hole. */
  #prepare(object: TrackedObject): void {
    const { body, collider, reach, state } = object;
    if (state.phase !== 'standing') return;
    if (state.spec.shape === 'cylinder' && !body.isSleeping()) resistRolling(body, state);
    const { position, rotation } = state;
    const { x, z, radius } = this.#hole;
    const nearby = radius + reach + Ground.NEAR;
    const offX = position[0] - x;
    const offZ = position[2] - z;
    const near = !object.ignoresHole && offX * offX + offZ * offZ < nearby * nearby;
    if (near !== object.near) {
      object.near = near;
      collider.setCollisionGroups(near ? OBJECT_GROUPS.nearHole : OBJECT_GROUPS.onGround);
    }
    if (!near) return;

    const previous = this.#previousHole;
    if (x !== previous.x || z !== previous.z || radius !== previous.radius) body.wakeUp();
    if (body.isSleeping()) return;
    if (object.massive) {
      if (!this.#settle(object, offX, offZ)) this.#right(object);
      return;
    }

    if (position[1] - halfExtent(state.spec, rotation, 1) > PULL_HEIGHT) return;
    for (const end of object.ends) {
      const [ex, ey, ez] = rotate(end, rotation);
      const point = { x: position[0] + ex, y: position[1] + ey, z: position[2] + ez };
      const dx = point.x - x;
      const dz = point.z - z;
      if (dx * dx + dz * dz > radius * radius) continue;
      body.applyImpulseAtPoint({ x: 0, y: -PULL * object.gravity * body.mass() * STEP, z: 0 }, point, true);
    }
  }

  /**
   * Swings something massive upright while it is near the hole. A Landmark is nearly as wide as the hole, so
   * at a slant it could wedge there for ever, and on its side it would never fit.
   */
  #right({ body, top, state: { rotation } }: TrackedObject): void {
    const [x, , z] = rotate(top, rotation);
    const spin = body.angvel();
    // The axis that turns its top towards the vertical, which is longer the further it leans.
    body.setAngvel({ x: spin.x - z * RIGHTING * STEP, y: spin.y, z: spin.z + x * RIGHTING * STEP }, true);
  }

  /**
   * Slides something massive upright to the middle of a hole that it only just fits, and returns whether it did.
   * Without this it would sit on the rim unless the hole stopped almost exactly beneath it, and be pushed along
   * instead of falling.
   */
  #settle({ body, top, state: { spec, rotation } }: TrackedObject, offX: number, offZ: number): boolean {
    const { radius } = this.#hole;
    const away = Math.sqrt(offX * offX + offZ * offZ);
    if (away > radius * SETTLING_REACH || !fits(spec, radius)) return false;
    const speed = Math.min(SETTLING_SPEED / Math.max(away, 1e-6), SETTLING_EASE);
    body.setLinvel({ x: -offX * speed, y: body.linvel().y, z: -offZ * speed }, true);
    const [x, , z] = rotate(top, rotation);
    body.setAngvel({ x: -z * SETTLING_EASE, y: body.angvel().y, z: x * SETTLING_EASE }, true);
    return true;
  }

  /** Reads where physics moved the object, and swallows it once it is deep enough. */
  #update(object: TrackedObject): void {
    const { body, state } = object;
    if (state.phase === 'swallowed') return;
    const previous = freezePose(state.position, state.rotation);
    if (body.isSleeping()) {
      // It hasn't moved, so once both poses match there is nothing left to update.
      if (state.previous.position !== state.position) object.state = Object.freeze({ ...state, previous });
      return;
    }
    if (object.near && state.phase === 'standing') {
      const speed = body.linvel();
      if (speed.y > FASTEST_LIFT) body.setLinvel({ x: speed.x, y: FASTEST_LIFT, z: speed.z }, false);
    }
    const { x, y, z } = body.translation();
    const turned = body.rotation();
    let phase: ObjectState['phase'] = state.phase;

    if (phase === 'standing' && this.#slipsIn(object, [x, y, z], [turned.x, turned.y, turned.z, turned.w])) {
      phase = 'falling';
      object.collider.setCollisionGroups(OBJECT_GROUPS.fallingIn);
      body.wakeUp();
    }
    if (phase === 'falling' && y < -object.reach - SWALLOW_DEPTH) {
      phase = 'swallowed';
      this.#fallen.push(object);
    }

    object.state = Object.freeze({
      spec: state.spec,
      ...freezePose([x, y, z], [turned.x, turned.y, turned.z, turned.w]),
      previous,
      phase,
      returns: false,
      isHidden: false,
      isCarried: false,
    });
  }

  /**
   * Whether the object's centre is below the ground, so that nothing can hold it and it should fall
   * freely. This stops several objects from jamming in the opening, and a moving hole from throwing
   * one back out.
   */
  #slipsIn(object: TrackedObject, [x, y, z]: Vec3, rotation: Quat): boolean {
    const dx = x - this.#hole.x;
    const dz = z - this.#hole.z;
    const overOpening = dx * dx + dz * dz < this.#hole.radius * this.#hole.radius;

    // One that almost fits can wedge, and a moving hole would then carry it along. Without friction
    // it slides in if it can. One that is too large, such as a ball resting on the rim, stays there.
    const hangs = overOpening && y - halfExtent(object.state.spec, rotation, 1) < -HANGING_DEPTH;
    object.hanging = hangs ? object.hanging + 1 : 0;
    updateGrip(object);

    return overOpening && y < -TIPPING_DEPTH;
  }

  /**
   * Without a timer a Freeze would have nothing to stop, so it is gone from the start. It stays in the list of
   * objects, so that everything keeps its place there whether or not the player uses Relaxed Mode.
   */
  #takeFreezesAway(): void {
    for (const object of this.#objects) {
      if (object.state.spec.pickup?.type !== 'freeze') continue;
      this.#world.removeRigidBody(object.body);
      object.state = Object.freeze({ ...object.state, phase: 'swallowed' as const });
    }
  }

  /** Counts what was swallowed in this step. With Sorting, Targets that went in together count in their right order. */
  #countFallen(): void {
    if (this.#fallen.length === 0) return;
    const fallen = this.#fallen;
    this.#fallen = [];
    if (this.#objectives.next !== null) {
      const placeOf = ({ state: { spec } }: TrackedObject) => (spec.pickup ? -1 : this.#objectives.placeOf(spec.kind));
      fallen.sort((a, b) => placeOf(a) - placeOf(b));
    }
    for (const object of fallen) {
      const { spec } = object.state;
      if (spec.pickup || this.#objectives.isInTurn(spec.kind)) {
        this.#world.removeRigidBody(object.body);
        this.#countSwallowed(spec);
        continue;
      }
      this.#mistakes += 1;
      this.#objectives.penalise();
      object.body.setEnabled(false);
      object.returnsIn = toTicks(RETURN_SECONDS);
      object.state = Object.freeze({ ...object.state, returns: true });
    }
  }

  #countSwallowed({ kind, pickup, ...spec }: ObjectSpec): void {
    if (pickup?.type === 'bomb') {
      if (!this.#effects.useShield()) this.#growth.shrink(pickup.scale, pickup.seconds);
      return;
    }
    if (pickup) {
      this.#effects.collect(pickup);
      return;
    }
    const mass = massOf({ kind, ...spec });
    this.#growth.add(mass);
    this.#objectives.countSwallowed(kind);
    this.#scoring.countSwallowed(mass);
    this.#load.countSwallowed(kind);
    this.#openGates(kind);
  }

  /** Opens every gate that a kind of object is the key to, for the rest of the Level. */
  #openGates(kind: string): void {
    const opening = this.#gates.filter(({ key, collider }) => key === kind && collider !== null);
    if (opening.length === 0) return;
    for (const gate of opening) {
      this.#world.removeCollider(gate.collider!, true);
      gate.collider = null;
    }
    this.#solids = this.#listSolids();
  }

  /** Puts a Target that was swallowed out of turn back where it started or, if that isn't clear, as near as it can be. */
  #bringBack(object: TrackedObject): void {
    object.returnsIn = Math.max(0, object.returnsIn! - 1);
    if (object.returnsIn > 0) return;
    const place = this.#findClearPlace(object);
    // Something is everywhere, so it waits until there is room.
    if (!place) return;
    object.returnsIn = null;
    this.#putDown(object, place);
  }

  /** Stands an object somewhere, turned as it was at first, and hands it back to physics. */
  #putDown(object: TrackedObject, place: Vec3): void {
    const { body, collider, home: { rotation }, state: { spec } } = object;
    const pose = freezePose(place, rotation);
    const still = { x: 0, y: 0, z: 0 };
    body.setTranslation({ x: place[0], y: place[1], z: place[2] }, false);
    body.setRotation({ x: rotation[0], y: rotation[1], z: rotation[2], w: rotation[3] }, false);
    body.setLinvel(still, false);
    body.setAngvel(still, false);
    collider.setCollisionGroups(OBJECT_GROUPS.onGround);
    body.setEnabled(true);
    body.wakeUp();
    object.near = false;
    object.hanging = 0;
    object.floor = null;
    updateGrip(object);
    object.state = Object.freeze({ spec, ...pose, previous: pose, phase: 'standing', returns: false, isHidden: false, isCarried: false });
  }

  /** Takes an object out of sight and out of physics, so that it never pushes the furniture above it. */
  #hideUnder(object: TrackedObject, cover: TrackedObject): HiddenObject & { readonly object: TrackedObject } {
    object.cover = cover;
    object.body.setEnabled(false);
    object.state = Object.freeze({ ...object.state, isHidden: true });
    return {
      object,
      get cover() {
        return cover.state;
      },
      start: cover.home,
      leapOut: (gap, way) => {
        object.cover = null;
        object.state = Object.freeze({ ...object.state, isHidden: false });
        this.#hidden = this.#hidden.filter((each) => each.object !== object);
        this.#leapTo(object, this.#findClearPlace(object, gap, way) ?? object.home.position);
      },
    };
  }

  #listHiding(): readonly number[] {
    if (this.#hidden.length === 0) return [];
    const covers = new Set(this.#hidden.map(({ object }) => object.cover));
    return Object.freeze(this.#objects.flatMap((object, index) => (covers.has(object) ? [index] : [])));
  }

  /** Keeps a load out of sight and out of physics until a crane lets go of it. */
  #hang(index: number): HeldObject {
    const { object, movable } = this.#movable[index]!;
    object.isHeld = true;
    object.body.setEnabled(false);
    object.state = Object.freeze({ ...object.state, isHidden: true, isCarried: true });
    const held: HeldObject = {
      index,
      movable,
      home: object.home,
      get state() {
        return object.state;
      },
      hold: (position, rotation) => {
        const { state } = object;
        const pose = freezePose(position, rotation);
        // Where it was before anyone could see it is of no interest.
        const previous = state.isHidden ? pose : freezePose(state.position, state.rotation);
        object.state = Object.freeze({ ...state, ...pose, previous, isHidden: false });
      },
      letGo: () => {
        const { position, rotation } = object.state;
        object.isHeld = false;
        this.#held = this.#held.filter((each) => each !== held);
        this.#putDown(object, position);
        object.state = Object.freeze({ ...object.state, previous: freezePose(position, rotation) });
      },
    };
    return held;
  }

  /** Has something that hit the rim leap to clear ground beside it. */
  #hopAside(object: TrackedObject, gap: number, way: number): void {
    object.body.setEnabled(false);
    this.#leapTo(object, this.#findClearPlace(object, gap, way) ?? object.home.position);
  }

  #leapTo(object: TrackedObject, to: Vec3): void {
    const from = object.state.position;
    const away = Math.sqrt((to[0] - from[0]) * (to[0] - from[0]) + (to[2] - from[2]) * (to[2] - from[2]));
    object.leap = { from, to, ticks: 0, length: toTicks(Math.min(LONGEST_LEAP, Math.max(SHORTEST_LEAP, away / LEAP_SPEED))) };
  }

  /** Moves something that leaps by one step. It turns once about the vertical, and becomes an ordinary object as it lands. */
  #carryOn(object: TrackedObject, leap: Leap): void {
    const { from, to } = leap;
    leap.ticks += 1;
    const share = leap.ticks / leap.length;
    if (share >= 1) {
      object.leap = null;
      const { home: { rotation }, state: { spec, position, rotation: turned }, collider } = object;
      const [x, y, z, w] = rotation;
      const isTaken = this.#world.intersectionWithShape({ x: to[0], y: to[1] + TOUCHING, z: to[2] }, { x, y, z, w }, collider.shape, undefined, OBJECT_GROUPS.onGround, collider) !== null;
      // Something has moved to where it was going to land, so it leaps on.
      const next = isTaken ? this.#findClearPlace(object) : null;
      const previous = freezePose(position, turned);
      this.#putDown(object, to);
      object.state = Object.freeze({ ...object.state, spec, previous });
      if (next) {
        object.body.setEnabled(false);
        this.#leapTo(object, next);
      }
      return;
    }
    const mix = (axis: 0 | 1 | 2) => from[axis] + (to[axis] - from[axis]) * share;
    const away = Math.sqrt((to[0] - from[0]) * (to[0] - from[0]) + (to[2] - from[2]) * (to[2] - from[2]));
    const up = 4 * (LEAP_HEIGHT + LEAP_RISE * away) * share * (1 - share);
    const [sin, cos] = sinCos(share * 180);
    const [x, y, z, w] = object.home.rotation;
    const { position, rotation } = object.state;
    object.state = Object.freeze({
      ...object.state,
      ...freezePose([mix(0), mix(1) + up, mix(2)], [cos * x + sin * z, cos * y + sin * w, cos * z - sin * x, cos * w - sin * y]),
      previous: freezePose(position, rotation),
    });
  }

  /**
   * The place nearest to where an object started that is clear of the hole, the walls and everything else. `gap` is the
   * metres to leave between it and the rim, and `first` the direction in which to look first, in degrees.
   */
  #findClearPlace(object: TrackedObject, gap = RETURN_GAP, first = 0): Vec3 | null {
    const { collider, home, reach, state: { spec } } = object;
    const [homeX, y, homeZ] = home.position;
    const { x: holeX, z: holeZ, radius } = this.#hole;
    const [halfX, halfZ] = [halfExtent(spec, home.rotation, 0), halfExtent(spec, home.rotation, 2)];
    const turned = { x: home.rotation[0], y: home.rotation[1], z: home.rotation[2], w: home.rotation[3] };
    const isClear = (x: number, z: number): boolean => {
      if (Math.abs(x) + halfX > this.#area.halfWidth || Math.abs(z) + halfZ > this.#area.halfDepth) return false;
      const apart = radius + reach + gap;
      if ((x - holeX) * (x - holeX) + (z - holeZ) * (z - holeZ) < apart * apart) return false;
      // Room for whatever else is about to land.
      const isTaken = this.#objects.some(({ leap, reach: other }) => {
        if (!leap) return false;
        const [offX, offZ] = [x - leap.to[0], z - leap.to[2]];
        return offX * offX + offZ * offZ < (reach + other) * (reach + other);
      });
      if (isTaken) return false;
      // It stays on its own side of every wall, where the Level checks found that it can be reached.
      const margin = Math.max(objectMargin(this.#level), Math.min(halfX, halfZ));
      if ((x !== homeX || z !== homeZ) && this.#solids.some((solid) => crossesSolid(solid, { x: homeX, z: homeZ }, { x, z }, margin))) return false;
      return this.#world.intersectionWithShape({ x, y: y + TOUCHING, z }, turned, collider.shape, undefined, OBJECT_GROUPS.onGround, collider) === null;
    };
    if (isClear(homeX, homeZ)) return home.position;
    for (let ring = 1; ring <= RETURN_RINGS; ring += 1) {
      for (let way = 0; way < RETURN_WAYS; way += 1) {
        const [sin, cos] = sinCos(first + (way * 360) / RETURN_WAYS);
        const [x, z] = [homeX + cos * ring * RETURN_RING, homeZ + sin * ring * RETURN_RING];
        if (isClear(x, z)) return [x, y, z];
      }
    }
    return null;
  }
}

function freezePose(position: Vec3, rotation: Quat): Pose {
  return Object.freeze({ position: Object.freeze(position), rotation: Object.freeze(rotation) });
}
