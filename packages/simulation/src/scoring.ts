import { toTicks } from './physics.ts';

/** Points for each cubic metre swallowed. */
const POINTS_PER_MASS = 100;
/** The longest gap between two swallows of one Combo, in seconds. */
export const COMBO_SECONDS = 1.5;
export const MOST_MULTIPLIER = 5;

export interface Combo {
  /** Swallows in the current Combo, or 0 without one. It has no limit, so sound can keep rising. */
  readonly count: number;
  /** What the latest swallow's points were multiplied by, from 1. */
  readonly multiplier: number;
  /** How much of the Combo time is left, from 1 down to 0. */
  readonly left: number;
}

/** Score and Combos. Nothing else in the simulation reads them, so they can't affect play or Stars. */
export class Scoring {
  #score = 0;
  #count = 0;
  #ticksLeft = 0;

  get score(): number {
    return this.#score;
  }

  get combo(): Combo {
    return {
      count: this.#count,
      multiplier: Math.min(MOST_MULTIPLIER, Math.max(1, this.#count)),
      left: this.#ticksLeft / toTicks(COMBO_SECONDS),
    };
  }

  /** Starts a step, before its swallows are counted. A swallow exactly at the Combo time still counts. */
  startStep(): void {
    if (this.#ticksLeft > 0) this.#ticksLeft -= 1;
    else this.#count = 0;
  }

  countSwallowed(mass: number): void {
    this.#count += 1;
    this.#ticksLeft = toTicks(COMBO_SECONDS);
    this.#score += Math.max(1, Math.round(mass * POINTS_PER_MASS)) * this.combo.multiplier;
  }
}
