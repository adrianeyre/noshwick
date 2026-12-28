/** The frame rate below which a phone is too slow (PRD section 11). */
export const SLOW = 30;

export interface FrameSummary {
  /** Whole seconds of play that were measured. */
  readonly seconds: number;
  readonly average: number;
  /** The frame rate of the worst second. */
  readonly lowest: number;
  /** How many seconds were below 30 frames. */
  readonly slow: number;
}

/** Sums up the frame rate of a Level a second at a time, because a number that changes all the time can't be written down. */
export class FrameLog {
  #second = { length: 0, frames: 0 };
  #length = 0;
  #frames = 0;
  #seconds = 0;
  #slow = 0;
  #lowest = Infinity;

  /** `seconds` is how long the last frame took. */
  add(seconds: number): void {
    this.#second.length += seconds;
    this.#second.frames += 1;
    const { length, frames } = this.#second;
    if (length < 1) return;
    const rate = frames / length;
    this.#length += length;
    this.#frames += frames;
    this.#seconds += 1;
    // Timers aren't exact, so a steady 30 can come out as 29.9.
    if (Math.round(rate) < SLOW) this.#slow += 1;
    this.#lowest = Math.min(this.#lowest, rate);
    this.#second = { length: 0, frames: 0 };
  }

  /** Nothing until a second has been played. */
  summarise(): FrameSummary | undefined {
    if (this.#seconds === 0) return undefined;
    return { seconds: this.#seconds, average: this.#frames / this.#length, lowest: this.#lowest, slow: this.#slow };
  }
}
