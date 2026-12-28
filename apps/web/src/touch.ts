import { vibrate } from './haptics.ts';

/** What can be felt in play. */
export type Touch = 'swallow' | 'tier' | 'bomb' | 'clear';

/**
 * Milliseconds on and off for each, which differ in length and rhythm, so that they can be told apart without looking:
 * a tick, two rising steps, one long shudder, and a small fanfare.
 */
export const PATTERNS: Readonly<Record<Touch, readonly number[]>> = {
  swallow: [12],
  tier: [25, 60, 60],
  bomb: [220],
  clear: [40, 60, 40, 60, 160],
};

/** The fewest milliseconds between two ticks, so that many swallows feel like a rattle and not like one long buzz. */
const SPACING = 90;

/** Turns what happens into vibrations. A new one replaces the last on every phone, so a tick never cuts a longer one short. */
export class Feeler {
  readonly #vibrate: (pattern: readonly number[]) => void;
  readonly #now: () => number;
  #busyUntil = 0;

  constructor(act: (pattern: readonly number[]) => void = vibrate, now: () => number = () => performance.now()) {
    this.#vibrate = act;
    this.#now = now;
  }

  readonly feel = (touch: Touch): void => {
    const now = this.#now();
    if (touch === 'swallow' && now < this.#busyUntil) return;
    const pattern = PATTERNS[touch];
    this.#busyUntil = now + Math.max(SPACING, pattern.reduce((sum, part) => sum + part, 0));
    this.#vibrate(pattern);
  };
}
