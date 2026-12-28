import { STEP, toTicks } from './physics.ts';

export const MOST_TIERS = 6;
const START_RADIUS = 1;
/** How much wider each Tier makes the hole. */
const GROWTH = 1.35;
/** Seconds in which the hole covers most of the way to a new width. */
const EASING = 0.09;

/** The hole's radius at a Tier, from 1. It avoids `**` because engines may round powers differently. */
export function tierRadius(tier: number): number {
  let radius = START_RADIUS;
  for (let reached = 1; reached < tier; reached += 1) radius *= GROWTH;
  return radius;
}

/** The hole's Tier, its growth meter and any Shrink. Swallowed mass only ever adds to it. */
export class Growth {
  /** Mass that fills the meter at each Tier but the last. */
  readonly #tierMass: readonly number[];
  #tier = 1;
  #mass = 0;
  #radius = START_RADIUS;
  #shrinkScale = 1;
  #shrinkTicks = 0;

  constructor(tierMass: readonly number[]) {
    this.#tierMass = tierMass;
  }

  get tier(): number {
    return this.#tier;
  }

  /** How many Tiers the Level has. */
  get tiers(): number {
    return this.#tierMass.length + 1;
  }

  /** How full the meter is, from 0 to 1. It stays full at the last Tier. */
  get meter(): number {
    const needed = this.#tierMass[this.#tier - 1];
    return needed === undefined ? 1 : this.#mass / needed;
  }

  /** The hole's radius now, which eases towards the one it should have. */
  get radius(): number {
    return this.#radius;
  }

  /** Seconds until a Shrink ends, or 0. */
  get shrinkLeft(): number {
    return this.#shrinkTicks * STEP;
  }

  /** Fills the meter. Mass beyond a full meter counts towards the next Tier. */
  add(mass: number): void {
    this.#mass += mass;
    for (;;) {
      const needed = this.#tierMass[this.#tier - 1];
      if (needed === undefined || this.#mass < needed) return;
      this.#mass -= needed;
      this.#tier += 1;
    }
  }

  /**
   * Makes the hole narrower for some seconds. A second hazard restarts the effect and never adds to
   * it: the narrower width and the longer time apply, so a weak hazard can't cut a strong one short.
   */
  shrink(scale: number, seconds: number): void {
    if (!(scale > 0 && scale < 1)) throw new RangeError(`A Shrink's scale must be between 0 and 1, not ${scale}`);
    if (!(seconds > 0 && seconds < Infinity)) throw new RangeError(`A Shrink must last some seconds, not ${seconds}`);
    this.#shrinkScale = this.#shrinkTicks > 0 ? Math.min(this.#shrinkScale, scale) : scale;
    this.#shrinkTicks = Math.max(this.#shrinkTicks, toTicks(seconds), 1);
  }

  /** Keeps the hole at a width that there is room for. It goes on widening as soon as it can. */
  stayAt(radius: number): void {
    this.#radius = radius;
  }

  /**
   * Advances by one step. `widening` is how many times as wide as its Tier a Power-up makes the hole. A Shrink still
   * applies then, so both together multiply. The hole only widens while `isOpen` says that its Tier has room.
   */
  tick(widening = 1, isOpen: (tier: number) => boolean = () => true): void {
    let wanted = tierRadius(this.#tier) * (this.#shrinkTicks > 0 ? this.#shrinkScale : 1) * widening;
    if (this.#shrinkTicks > 0) this.#shrinkTicks -= 1;
    if (wanted > this.#radius && !isOpen(this.#tier)) wanted = this.#radius;
    const difference = wanted - this.#radius;
    this.#radius = Math.abs(difference) < 0.001 ? wanted : this.#radius + (difference * STEP) / EASING;
  }
}
