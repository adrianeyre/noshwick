import { STEP, toTicks } from './physics.ts';

export type Result = 'playing' | 'cleared' | 'failed';
export type Stars = 0 | 1 | 2 | 3;

export interface TargetCount {
  readonly kind: string;
  readonly total: number;
  readonly remaining: number;
}

/** Decides how a Level ends. It counts time in whole steps, so results on a threshold are exact. */
export class Objectives {
  readonly #timeLimit: number | null;
  readonly #targets: { readonly kind: string; readonly total: number; remaining: number }[];
  #timeLeft: number | null;
  #result: Result = 'playing';
  /** Steps lost for a mistake with Sorting, or null without that rule. */
  readonly #penalty: number | null;

  /**
   * Every object of a Target kind is a Target. With a `penalty`, in seconds, they must be swallowed in order. A time
   * limit of null is Relaxed Mode: the Level can't fail, and a mistake has no time to take away.
   */
  constructor(timeLimit: number | null, targets: readonly string[], kinds: readonly string[], penalty: number | null = null) {
    this.#penalty = penalty === null ? null : toTicks(penalty);
    this.#timeLimit = timeLimit === null ? null : toTicks(timeLimit);
    this.#timeLeft = this.#timeLimit;
    this.#targets = targets.map((kind) => {
      const total = kinds.filter((other) => other === kind).length;
      return { kind, total, remaining: total };
    });
  }

  get result(): Result {
    return this.#result;
  }

  /** Seconds, or null without a timer. */
  get timeLeft(): number | null {
    return this.#timeLeft === null ? null : this.#timeLeft * STEP;
  }

  get targets(): readonly TargetCount[] {
    return this.#targets.map((target) => ({ ...target }));
  }

  /** None until the Level is cleared. */
  get stars(): Stars {
    if (this.#result !== 'cleared') return 0;
    // The other Stars are for speed, which nothing measures without a timer.
    if (this.#timeLeft === null || this.#timeLimit === null) return 1;
    // Fifths of the time limit, in whole numbers: 20% earns the second Star and 40% the third.
    const fifths = this.#timeLeft * 5;
    if (fifths >= this.#timeLimit * 2) return 3;
    return fifths >= this.#timeLimit ? 2 : 1;
  }

  /** With Sorting, the only kind of Target that may be swallowed now, or null without it or once none is left. */
  get next(): string | null {
    if (this.#penalty === null) return null;
    return this.#targets.find(({ remaining }) => remaining > 0)?.kind ?? null;
  }

  /** The place of a kind in the list of Targets, or -1 if it isn't one. */
  placeOf(kind: string): number {
    return this.#targets.findIndex((target) => target.kind === kind);
  }

  /** Whether it is the turn of a kind. Only Targets have turns, and only with Sorting. */
  isInTurn(kind: string): boolean {
    return this.#penalty === null || this.placeOf(kind) < 0 || this.next === kind;
  }

  /** Takes time away for a mistake. The last second always stays, so a mistake alone never ends the Level. */
  penalise(): void {
    if (this.#timeLeft === null) return;
    const least = Math.min(this.#timeLeft, toTicks(1));
    this.#timeLeft = Math.max(least, this.#timeLeft - (this.#penalty ?? 0));
  }

  countSwallowed(kind: string): void {
    const target = this.#targets.find((other) => other.kind === kind);
    if (target) target.remaining -= 1;
  }

  /** Ends a step, after its swallows are counted. Clearing comes first, so the last step still counts. */
  endStep(timerRunning: boolean): void {
    if (timerRunning && this.#timeLeft !== null) this.#timeLeft -= 1;
    if (this.#targets.every(({ remaining }) => remaining === 0)) this.#result = 'cleared';
    else if (this.#timeLeft !== null && this.#timeLeft <= 0) this.#result = 'failed';
  }
}
