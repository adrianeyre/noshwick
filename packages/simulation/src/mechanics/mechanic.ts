import type { z } from 'zod';
import type { Hole, ObjectState, Pose } from '../simulation.ts';
import type { Solid } from '../solid.ts';
import type { Quat, Vec3 } from '../vector.ts';

/** An object that a Mechanic can move. Only objects that aren't falling into the hole are offered. */
export interface MovableObject {
  /** Its place in the state's list of objects. */
  readonly index: number;
  readonly state: ObjectState;
  /**
   * Makes the floor under it move for this step, in metres per second. The object is brought to that speed
   * with no more force than friction has, so a wall or a heavier object can still hold it back.
   */
  carry(x: number, z: number): void;
  /** Adds to its speed, in metres per second. Friction and collisions then act on it as usual. */
  push(x: number, z: number): void;
  /** Spins it about the vertical for this step, in degrees per second. A positive speed turns its front from +z to +x. */
  turn(speed: number): void;
  /** Rolls it back onto its feet or wheels, if it has fallen over, at some degrees per second. */
  right(speed: number): void;
  /** Lets physics leave it alone until something touches it. */
  sleep(): void;
  /**
   * Keeps it on solid ground for this step, as if the hole weren't there. Otherwise a hole that moves close by wakes
   * it, and a tall stack then creeps. Only for something that the opening doesn't reach.
   */
  ignoreHole(): void;
  /**
   * Has it bounce off the hole's rim to clear ground at least `gap` metres from it. `way` is the direction in which to
   * look for that first, in degrees. It touches nothing until it lands.
   */
  hop(gap: number, way: number): void;
}

/** Something that a crane has yet to let go of. It touches nothing, and nothing touches it. */
export interface HeldObject {
  /** Its place in the state's list of objects. */
  readonly index: number;
  readonly state: ObjectState;
  /** Where a Level places it, which is where it should land. */
  readonly home: Pose;
  /** The same object as a Mechanic can move it once it is let go. */
  readonly movable: MovableObject;
  /** Shows it in the air for this step. Until the first time, nobody can see it. */
  hold(position: Vec3, rotation: Quat): void;
  /** Lets it fall from where it is, as an ordinary object. */
  letGo(): void;
}

/** Something that is still hidden beneath furniture. */
export interface HiddenObject {
  /** The furniture. */
  readonly cover: ObjectState;
  /** Where the furniture stood at first. */
  readonly start: Pose;
  /**
   * Shows it, and has it leap to clear ground at least `gap` metres from the hole's rim. `way` is the direction in
   * which to look for that first, in degrees. It touches nothing until it lands, so it never pushes the furniture.
   */
  leapOut(gap: number, way: number): void;
}

/** What a Mechanic can see and do in one step. */
export interface Moment {
  readonly hole: Hole;
  readonly objects: readonly MovableObject[];
  /** What hides beneath furniture, which is not among the objects. */
  readonly hidden: readonly HiddenObject[];
  /** What cranes have yet to let go of, which is not among the objects either. */
  readonly held: readonly HeldObject[];
  /** Half the width and depth of the area that objects are kept in, in metres from the middle of the Level. */
  readonly area: {
    readonly halfWidth: number;
    readonly halfDepth: number;
    /** Room to leave between an object and a wall, so that the hole can reach it even in a corner. */
    readonly margin: number;
  };
  /** Whether the timer is running, which it does from the first drag. */
  readonly started: boolean;
  /** The walls and shut gates that nothing can pass. */
  readonly solids: readonly Solid[];
  /** The kinds of object that water never moves, because they are what it comes from. */
  readonly fixed: ReadonlySet<string>;
  /** Shrinks the hole to a share of its width for some seconds. */
  shrink(scale: number, seconds: number): void;
}

/** Someone in a crowd. They are not objects: physics doesn't move them and nothing can swallow them. */
export interface Person extends Pose {
  /** The same for as long as the Level is played. */
  readonly id: number;
  /** The name of their model. */
  readonly kind: string;
  /** Where they were one step earlier. A position is the point on the ground between their feet. */
  readonly previous: Pose;
  /** How much of them to draw, from 0 to 1, as they come out of one door and go in at another. */
  readonly solidity: number;
}

/** What a player sees and hears of a bell. */
export interface BellState {
  /** How often it has rung. */
  readonly rings: number;
  /** Seconds until the doors open, while it rings as a warning, or 0. */
  readonly warning: number;
  /** Whether anyone that it let out is still outside. */
  readonly isOut: boolean;
}

/** Something that heats up and cools down, as a player sees and hears it. */
export interface HeatedObject {
  /** Its place in the state's list of objects. */
  readonly object: number;
  /** A warning comes before every time that it is hot. Only a hot one Shrinks the hole. */
  readonly phase: 'cool' | 'warning' | 'hot';
  /** Seconds until the next phase, and how much of this one is over, from 0 to 1. */
  readonly left: number;
  readonly share: number;
}

interface Place {
  readonly x: number;
  readonly z: number;
}

/** A crane that brings loads, as a player sees and hears it. */
export interface CraneState extends Place {
  /** Metres from its tower to the furthest point of its path. */
  readonly reach: number;
  /** Where the rope hangs from, and the hook at the end of it, which swings. */
  readonly trolley: Place;
  readonly hook: Vec3;
  /** Both of them one step earlier. */
  readonly previous: { readonly trolley: Place; readonly hook: Vec3 };
  /** A warning comes before every load that falls. */
  readonly phase: 'waiting' | 'lifting' | 'swinging' | 'warning' | 'returning' | 'done';
  /** The place of what it carries in the state's list of objects, or null. */
  readonly load: number | null;
  /** Where the next load will land, and how far that reaches from the middle. Null while there is nothing on its way. */
  readonly mark: (Place & { readonly reach: number }) | null;
  /** Seconds until it lets go, during the warning, and how much of the warning is over, from 0 to 1. */
  readonly left: number;
  readonly share: number;
  /** Loads that it has yet to drop. */
  readonly remaining: number;
  /** How many have come down, apart from those that went straight into the hole. */
  readonly landings: number;
}

/** Water from a sprinkler: which way it goes, as a step of one metre, and how far it gets in metres. */
export interface Jet {
  readonly x: number;
  readonly z: number;
  readonly length: number;
}

/** A sprinkler, as a player sees and hears it. */
export interface Sprinkler {
  /** Its place in the state's list of objects. */
  readonly object: number;
  /** Degrees that it has turned from the way that it stands. */
  readonly turned: number;
  readonly isOn: boolean;
  /** Seconds until its water comes on, while it gurgles as a warning, or 0. */
  readonly gurgling: number;
  /** None while it is off. */
  readonly jets: readonly Jet[];
  /** Metres that a jet widens by on each side for every metre that it goes. */
  readonly widening: number;
}

/** A tide, as a player sees and hears it. */
export interface TideState {
  /** The way that it runs, as a step of one metre. In still water, the way that it runs next. */
  readonly x: number;
  readonly z: number;
  /** From 0 for still water to 1. */
  readonly strength: number;
  /** Seconds until it runs the other way, once the player is told that it is about to turn, or 0. */
  readonly turning: number;
  /** The places in the state's list of objects of whatever floats, also if it is too heavy for the tide to move. */
  readonly afloat: readonly number[];
}

/** The waves on a beach, as a player sees and hears them. */
export interface WavesState {
  /** How far from the north the water reaches, as a place along the z axis. Between two waves, that is the shore. */
  readonly front: number;
  /** 1 while a wave runs up the beach, -1 while it runs back, and 0 while the water stands still. */
  readonly way: -1 | 0 | 1;
  /** Seconds until the next wave breaks, once the player is told that it is coming, or 0. */
  readonly coming: number;
  /** How many have broken. */
  readonly count: number;
}

/** A ghost that moves furniture, as a player sees and hears it. It is not an object: nothing touches it. */
export interface GhostState extends Place {
  readonly phase: 'resting' | 'floating' | 'warning' | 'moving';
  /** The place in the state's list of objects of the piece that it is about to move or moves now, or null. */
  readonly object: number | null;
  /** Where it was one step earlier. */
  readonly previous: Place;
}

/** A belt that a switch turns round, as a player sees and hears it. */
export interface BeltState {
  /** The place of its settings in the Level's list of Mechanics. */
  readonly mechanic: number;
  /** Whether it runs from its last point to its first. */
  readonly isReversed: boolean;
  /** How often it has turned round. */
  readonly switched: number;
}

export interface RunningMechanic {
  /** Called once a step, after the hole moves and before physics does. */
  step(moment: Moment): void;
  /** What the hole can't pass through at the moment, apart from walls. Objects still can. */
  readonly inTheWay?: readonly Solid[];
  readonly people?: readonly Person[];
  readonly bell?: BellState;
  /** What heats up, apart from what the hole has swallowed. */
  readonly heated?: readonly HeatedObject[];
  /** What sprays water, apart from what the hole has swallowed. */
  readonly sprinklers?: readonly Sprinkler[];
  readonly tide?: TideState;
  readonly waves?: WavesState;
  readonly ghosts?: readonly GhostState[];
  /** Only a belt that has a switch. */
  readonly belt?: BeltState | undefined;
  /** How soon the hole goes where it is steered while its middle is at a spot, for each second, or null where nothing makes it slide. */
  gripAt?(x: number, z: number): number | null;
  /** How often the hole has been burnt. */
  readonly burns?: number;
  /** Nothing until the first step. */
  readonly crane?: CraneState | undefined;
}

/** The size of a Level, in metres. */
export interface LevelSize {
  readonly width: number;
  readonly depth: number;
}

/** A reusable behaviour that Level files switch on and configure. */
export interface Mechanic<Settings extends z.ZodType> {
  /** Validates its entry in a Level file, including its `type`. */
  readonly settings: Settings;
  /**
   * Starts it for one play of a Level. Anything random must come from `random`, so that runs repeat. `all` has every
   * Mechanic of the Level, for one that works together with others, and `size` is how large the Level is.
   */
  start(settings: z.output<Settings>, random: () => number, all: readonly { readonly type: string }[], size: LevelSize): RunningMechanic;
}

/** Declares a Mechanic, so that TypeScript works out its settings from their validation. */
export function defineMechanic<Settings extends z.ZodType>(mechanic: Mechanic<Settings>): Mechanic<Settings> {
  return mechanic;
}
