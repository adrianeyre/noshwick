/** Semitones above the first swallow for each one after it, along a pentatonic scale, which always sounds in tune. */
const SCALE = [0, 2, 4, 7, 9];
const OCTAVE = 12;
/** Two octaves up. Any higher is shrill, so a longer Combo stays here. */
const HIGHEST = 2 * OCTAVE;

/** How much faster to play a swallow's sound, which raises its pitch, for its place in the Combo from 1. */
export function comboPitch(combo: number): number {
  const step = combo - 1;
  const semitones = Math.floor(step / SCALE.length) * OCTAVE + SCALE[step % SCALE.length]!;
  return 2 ** (Math.min(HIGHEST, semitones) / OCTAVE);
}

/** How loud the music is, and one tune over it. Only one tune plays at a time. */
export const MUSIC_VOLUME = 0.16;
export const TUNE_VOLUME = 0.22;
/** The most swallows heard at once, how loud the first is, and how much quieter each one over it is. */
export const MOST_VOICES = 6;
const VOICE_VOLUME = 0.185;
const NEXT_VOICE = 0.75;
/** Seconds between two swallows in the same moment, so that they rattle in instead of merging. */
const SPACING = 0.03;
/** A swallow that would be heard later than this is left out. */
const LATEST = 0.12;

export interface Voice {
  /** When to start, on the clock of the times given. */
  readonly start: number;
  readonly volume: number;
}

/**
 * Shares out the sound of swallows. Each voice in use at the same time has its own volume, and all of them
 * with a tune and the music add up to less than full volume, so however many objects fall in at once, nothing distorts.
 */
export class Mix {
  readonly #busyUntil: number[] = Array.from({ length: MOST_VOICES }, () => 0);
  #lastStart = -Infinity;

  /** Finds a voice for a sound of some seconds, or null when there are already enough. */
  add(now: number, seconds: number): Voice | null {
    const start = Math.max(now, this.#lastStart + SPACING);
    if (start - now > LATEST) return null;
    const voice = this.#busyUntil.findIndex((until) => until <= start);
    if (voice < 0) return null;
    this.#busyUntil[voice] = start + seconds;
    this.#lastStart = start;
    return { start, volume: VOICE_VOLUME * NEXT_VOICE ** voice };
  }
}
