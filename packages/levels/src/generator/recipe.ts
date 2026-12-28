import type { Extra, Plan } from './plan.ts';

/** One way of laying out a World's Levels, with its own way of playing. */
export interface Pattern {
  readonly name: string;
  /** What the player does here that the other patterns of the World don't ask for. */
  readonly about: string;
  /** The first Course that uses it, if the World keeps it for later. That is the start of a block of ten. */
  readonly from?: number;
  /** What it seldom has room for, so that a Course which adds that has another pattern. */
  readonly without?: readonly Extra[];
  /**
   * Lays out the Level. It keeps clear what its Mechanic needs, then calls `walls` once, which puts up whatever walls
   * the Course asks for where there is room, and then places everything else.
   */
  build(plan: Plan, walls: () => void): void;
}

/** What the generator has to know about a World. Its models and the measures of its Levels come from the designed ones. */
export interface Recipe {
  /** As Level files write it. */
  readonly world: string;
  readonly landmark: string;
  /** How much more of the time the Bot has left in this World's designed Levels than in the others', as a share. */
  readonly ease: number;
  /** The same for single Courses, where the designed Levels on both sides are much easier or harder than elsewhere. */
  readonly easeOf?: Readonly<Record<number, number>>;
  /** What the first ten Courses add to the World's own Mechanic. One that isn't listed adds nothing. */
  readonly extras: Readonly<Record<number, readonly Extra[]>>;
  /** What later Courses choose from. */
  readonly later: readonly (readonly Extra[])[];
  /** What its walls look like. */
  readonly look: 'stone' | 'fence';
  /** Kinds that can open a gate. */
  readonly keys?: readonly string[];
  /** Kinds that weigh the hole down. */
  readonly heavy?: readonly string[];
  /** Kinds worth shutting in a yard, from the largest. */
  readonly treasure?: readonly string[];
  /** Kinds that fall flat when they are knocked and then need a wider hole. They are Targets only where there is a Tier to spare. */
  readonly topples?: readonly string[];
  /** Kinds that stand about anywhere, to fill what a pattern leaves empty. */
  readonly fillers: readonly string[];
  readonly patterns: readonly Pattern[];
  /** Adds what follows from everything that was placed, such as which animals run. It runs last. */
  finish?(plan: Plan): void;
  /** Stands the scenery beyond the edge. */
  dress(plan: Plan): void;
}
