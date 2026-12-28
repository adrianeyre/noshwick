import type { PowerUpType, Result, SimulationState, Stars } from '@noshwick/simulation';

/** What has happened since a Level was started, which is all that progress needs to know about it. */
export interface Run {
  readonly result: Result;
  /** Every kind of object swallowed, without Power-ups and bombs. */
  readonly kinds: readonly string[];
  /** How many objects were swallowed. */
  readonly swallowed: number;
  readonly longestCombo: number;
  readonly powerUps: readonly PowerUpType[];
  /** How often something hot was touched. */
  readonly burns: number;
  /** Whether the Level has the Sorting rule, and how many Targets were swallowed out of turn. */
  readonly isSorting: boolean;
  readonly mistakes: number;
  /** Things that were found under furniture. */
  readonly found: number;
  readonly stars: Stars;
  readonly score: number;
  /** Seconds, or null in Relaxed Mode, which has no timer. */
  readonly timeLeft: number | null;
  /** The Wave reached, which is always 1 outside Endless. */
  readonly wave: number;
  /** Whether time ran out the last time, before the player tried again. */
  readonly afterFailure: boolean;
}

/** Follows a play of a Level through its states. */
export class RunRecord {
  readonly #kinds = new Set<string>();
  readonly #powerUps = new Set<PowerUpType>();
  readonly #isSorting: boolean;
  readonly #afterFailure: boolean;
  #swallowed = 0;
  #longestCombo = 0;
  #found = 0;
  #last: SimulationState;

  constructor(start: SimulationState, afterFailure = false) {
    this.#last = start;
    this.#isSorting = start.next !== null;
    this.#afterFailure = afterFailure;
  }

  /** Takes the state after some steps. Returns whether anything happened that progress could depend on. */
  follow(state: SimulationState): boolean {
    const before = this.#last;
    this.#last = state;
    const gone = state.objects.filter(({ phase }, index) => phase === 'swallowed' && before.objects[index]!.phase !== 'swallowed');
    for (const { spec: { kind, pickup }, returns } of gone) {
      if (pickup) {
        if (pickup.type !== 'bomb') this.#powerUps.add(pickup.type);
      } else {
        // One that comes back was still swallowed, but it can't count twice.
        this.#kinds.add(kind);
        if (!returns) this.#swallowed += 1;
      }
    }
    this.#longestCombo = Math.max(this.#longestCombo, state.combo.count);
    this.#found += Math.max(0, before.hiding.length - state.hiding.length);
    return gone.length > 0 || state.hiding.length !== before.hiding.length || state.result !== before.result;
  }

  read(): Run {
    const { result, burns, mistakes, stars, score, timeLeft, endless } = this.#last;
    return {
      result,
      kinds: [...this.#kinds],
      swallowed: this.#swallowed,
      longestCombo: this.#longestCombo,
      powerUps: [...this.#powerUps],
      burns,
      isSorting: this.#isSorting,
      mistakes,
      found: this.#found,
      stars,
      score,
      timeLeft,
      wave: endless?.wave ?? 1,
      afterFailure: this.#afterFailure,
    };
  }
}
