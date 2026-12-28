import { z } from 'zod';
import { SLOWEST, type Heavy } from './obstacles.ts';
import { STEP, toTicks } from './physics.ts';

export const specialRule = z.discriminatedUnion('type', [
  z
    .strictObject({ type: z.literal('sorting'), penalty: z.number().min(0).max(30).default(3).describe('Seconds lost when a Target is swallowed out of turn.') })
    .describe('Targets must be swallowed in the order that the Level lists them. One that is out of turn comes back.'),
  z
    .strictObject({ type: z.literal('weight'), limit: z.int().min(1).max(20).meta({ examples: [3] }) })
    .describe('Swallowing more heavy items than the limit close together slows the hole further.'),
]);

/** One entry in a Level's list of Special Rules. */
export type SpecialRule = z.output<typeof specialRule>;

/** What each heavy item over the limit leaves of the hole's speed. */
const OVERLOADED = 0.75;

export interface LoadState {
  /** Heavy items that slow the hole at the moment. */
  readonly count: number;
  /** How many the hole can carry before it slows further, or null without the Weight rule. */
  readonly limit: number | null;
  /** The hole's top speed as a share of what it would be without them. */
  readonly speed: number;
  /** Seconds until the hole has recovered, or 0. */
  readonly left: number;
}

/** The heavy items that slow the hole. Each one counts for its own time. */
export class Load {
  readonly #heavy: ReadonlyMap<string, Heavy>;
  readonly #limit: number | null;
  #carried: { readonly speed: number; ticks: number }[] = [];

  constructor(heavy: readonly Heavy[], limit: number | null) {
    this.#heavy = new Map(heavy.map((item) => [item.kind, item]));
    this.#limit = limit;
  }

  countSwallowed(kind: string): void {
    const item = this.#heavy.get(kind);
    if (item) this.#carried.push({ speed: item.speed, ticks: Math.max(1, toTicks(item.seconds)) });
  }

  get state(): LoadState {
    const count = this.#carried.length;
    let speed = this.#carried.reduce((least, each) => Math.min(least, each.speed), 1);
    // Without the Weight rule, another heavy item only keeps the hole slow for longer.
    for (let over = this.#limit ?? count; over < count; over += 1) speed *= OVERLOADED;
    const left = this.#carried.reduce((most, { ticks }) => Math.max(most, ticks), 0) * STEP;
    return { count, limit: this.#limit, speed: Math.max(SLOWEST, speed), left };
  }

  /** Starts a step. */
  tick(): void {
    if (this.#carried.length === 0) return;
    for (const each of this.#carried) each.ticks -= 1;
    this.#carried = this.#carried.filter(({ ticks }) => ticks > 0);
  }
}
