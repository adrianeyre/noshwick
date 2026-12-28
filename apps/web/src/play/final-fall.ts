import type { SimulationState } from '@noshwick/simulation';

// The last Target of a Level goes down in slow motion. Only the frames are stretched: the simulation takes exactly the
// same steps as without it, so the time left, the Stars and the Score stay the same.

/** The share of its usual speed at which play goes on. */
const SLOW = 0.3;
/** Seconds of the player's own time that this lasts at most, and in which play then gets back to its speed. */
const LASTS = 1.4;
const RECOVERS = 0.5;

/** The Target that has started to fall and is the last one of the Level, as its place in the list of objects. */
export function findFinalFall({ result, endless, targets, next, objects }: SimulationState): number | null {
  // In Endless there is always another Wave.
  if (result !== 'playing' || endless) return null;
  const left = targets.filter(({ remaining }) => remaining > 0);
  // Most of the time there is more to do, and then nothing has to be counted.
  if (left.length === 0 || (next !== null && left.length > 1)) return null;
  const falling = new Map(left.map(({ kind }) => [kind, 0]));
  let last: number | null = null;
  objects.forEach(({ phase, spec: { kind }, position }, index) => {
    if (phase !== 'falling' || !falling.has(kind)) return;
    falling.set(kind, falling.get(kind)! + 1);
    // Of several at once, the one that has furthest to go is the last.
    if (last === null || position[1] > objects[last]!.position[1]) last = index;
  });
  return left.every(({ kind, remaining }) => falling.get(kind)! >= remaining) ? last : null;
}

/** How fast play goes on some seconds after the last Target started to fall, as a share of its usual speed. */
export function speedAt(seconds: number): number {
  if (seconds < LASTS) return SLOW;
  return Math.min(1, SLOW + ((1 - SLOW) * (seconds - LASTS)) / RECOVERS);
}
