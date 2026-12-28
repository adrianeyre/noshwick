import { TIME } from '@noshwick/levels/player';

/** The shares of its time that a Level can have left before another limit would be fairer. */
const LITTLE = 0.1;
const MUCH = 0.6;
/** How much of a fair limit a clear takes. Whoever made the Level knows it better than anybody else will. */
const TAKEN = 0.65;
const STEP = 5;

/** Suggests another time limit after a clear with very little or a lot of time left, or nothing if it was about right. */
export function suggestTime(limit: number, left: number): number | null {
  const share = left / limit;
  if (share >= LITTLE && share <= MUCH) return null;
  const fair = Math.min(TIME.most, Math.max(TIME.least, Math.ceil((limit - left) / TAKEN / STEP) * STEP));
  // It must help: more time after a narrow clear, and less after an easy one.
  return (share < LITTLE ? fair > limit : fair < limit) ? fair : null;
}
