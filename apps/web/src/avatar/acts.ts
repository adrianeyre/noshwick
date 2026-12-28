import type { Gesture } from './motions.ts';

/** Something that the Avatar does once, such as celebrating a clear, before it goes back to standing. */
export interface Act {
  readonly steps: readonly { readonly gesture: Gesture; readonly seconds: number }[];
  /** Whether Nosh throws confetti. */
  readonly confetti: boolean;
}

const CLEAR: Act = { steps: [{ gesture: 'celebrate', seconds: 2.4 }, { gesture: 'happy', seconds: 1.6 }], confetti: false };
/** For 3 Stars, and for the fall of a Landmark. */
const TRIUMPH: Act = { steps: [{ gesture: 'happy', seconds: 0.8 }, { gesture: 'celebrate', seconds: 7.2 }], confetti: true };
/** Sorry for a moment, and then ready to go again. It never sulks at the player. */
const FAILURE: Act = { steps: [{ gesture: 'disappointed', seconds: 2 }, { gesture: 'happy', seconds: 1.6 }], confetti: false };

export function actFor(result: { readonly stars: number; readonly isFinale: boolean }): Act {
  if (result.stars === 0) return FAILURE;
  return result.stars === 3 || result.isFinale ? TRIUMPH : CLEAR;
}

export function lengthOf({ steps }: Act): number {
  return steps.reduce((sum, { seconds }) => sum + seconds, 0);
}

/** What the Avatar does so many seconds into an act, or null once it is over. */
export function gestureAt({ steps }: Act, time: number): Gesture | null {
  let end = 0;
  return steps.find(({ seconds }) => time < (end += seconds))?.gesture ?? null;
}

/** The one pose that stands for an act, for players who prefer less motion. */
export function poseOf({ steps }: Act): Gesture {
  return steps.at(-1)!.gesture;
}
