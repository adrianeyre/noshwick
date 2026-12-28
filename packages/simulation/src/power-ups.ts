import { z } from 'zod';
import { pickupSize, seconds, spot } from './fields.ts';
import { STEP, toTicks } from './physics.ts';

/** How much wider Giant makes the hole. */
export const GIANT_SCALE = 1.5;

const lasting = <Type extends string>(type: Type, usual: number) =>
  z.strictObject({ type: z.literal(type), ...spot, size: pickupSize, seconds: seconds.default(usual).describe('How long it lasts.') });

export const powerUp = z.discriminatedUnion('type', [
  lasting('magnet', 8).describe('Pulls nearby objects towards the hole.'),
  lasting('freeze', 5).describe('Stops the timer.'),
  lasting('giant', 8).describe('Widens the hole by half.'),
  z.strictObject({ type: z.literal('shield'), ...spot, size: pickupSize }).describe('Lasts until it has stopped one bomb.'),
  lasting('radar', 12).describe('Points to the nearest Targets that are left.'),
]);

/** One entry in a Level's list of Power-ups. */
export type PowerUp = z.output<typeof powerUp>;
export type PowerUpType = PowerUp['type'];
type Timed = Exclude<PowerUpType, 'shield'>;

export interface ActiveEffect {
  readonly type: PowerUpType;
  /** Seconds until it ends, or null for a Shield, which lasts until it is used. */
  readonly left: number | null;
  /** The share of its time that is left, from 1 down to 0. */
  readonly share: number;
}

/** The Power-ups that are working at the moment. They belong to one play of a Level, so none is ever carried over. */
export class Effects {
  /** In the order that they were collected. */
  readonly #running = new Map<Timed, { left: number; readonly ticks: number }>();
  #hasShield = false;

  /** Starts a Power-up. One that is already working starts its time again and never adds to it. */
  collect(collected: PowerUp): void {
    if (collected.type === 'shield') {
      this.#hasShield = true;
      return;
    }
    const ticks = Math.max(1, toTicks(collected.seconds));
    // A shorter one never cuts a longer one short.
    const left = Math.max(ticks, this.#running.get(collected.type)?.left ?? 0);
    this.#running.set(collected.type, { left, ticks: left });
  }

  has(type: Timed): boolean {
    return this.#running.has(type);
  }

  /** Uses up the Shield, and returns whether there was one. */
  useShield(): boolean {
    const had = this.#hasShield;
    this.#hasShield = false;
    return had;
  }

  /** How many times as wide as its Tier the hole is. */
  get widening(): number {
    return this.has('giant') ? GIANT_SCALE : 1;
  }

  get active(): readonly ActiveEffect[] {
    const timed = [...this.#running].map(([type, { left, ticks }]) => ({ type, left: left * STEP, share: left / ticks }));
    return this.#hasShield ? [...timed, { type: 'shield' as const, left: null, share: 1 }] : timed;
  }

  /** Ends a step. */
  endStep(): void {
    for (const [type, running] of this.#running) {
      running.left -= 1;
      if (running.left <= 0) this.#running.delete(type);
    }
  }
}
