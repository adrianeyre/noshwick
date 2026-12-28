import type { Run } from '../play/run.ts';
import { addDaily, addEndless, addPlay, type Outcome, type Reward } from './changes.ts';
import { toLocalDate } from './days.ts';
import { protection, type Protection } from './protect.ts';
import type { Save } from './save.ts';
import { getProgress, type Progress } from './store.ts';

/** What a play counts towards. */
export type Counted =
  | { readonly type: 'level'; readonly level: string }
  | { readonly type: 'endless'; readonly world: string }
  /** The date that the challenge was opened for. */
  | { readonly type: 'daily'; readonly date: string };

/** The best Score so far, and whether the latest play is the one that reached it. */
export interface Best {
  readonly score: number;
  readonly isNew: boolean;
}

function add(save: Save, counted: Counted, run: Run, date: string): Outcome {
  if (counted.type === 'endless') return addEndless(save, counted.world, run);
  if (counted.type === 'daily') return addDaily(save, counted.date, run, date);
  return addPlay(save, { ...run, level: counted.level }, date);
}

function readScore({ endless, daily }: Save, counted: Counted): number | null {
  if (counted.type === 'endless') return endless[counted.world]?.score ?? 0;
  if (counted.type === 'daily') return daily[counted.date] ?? 0;
  return null;
}

/** Adds the plays of one Level to the player's progress, and holds what the latest one has given. */
export class Recorder {
  readonly counted: Counted;
  readonly #progress: Progress;
  readonly #protection: Pick<Protection, 'ask'>;
  readonly #now: () => Date;
  #rewards: readonly Reward[] = [];
  #best: Best | null = null;

  constructor(counted: Counted, progress = getProgress(), asking: Pick<Protection, 'ask'> = protection, now = () => new Date()) {
    this.counted = counted;
    this.#progress = progress;
    this.#protection = asking;
    this.#now = now;
  }

  /** Everything that the player has been given since the Level was last started. */
  get rewards(): readonly Reward[] {
    return this.#rewards;
  }

  /** Null for a Level, and until something has happened in the play. */
  get best(): Best | null {
    return this.#best;
  }

  readonly start = (): void => {
    this.#rewards = [];
    this.#best = null;
  };

  readonly record = (run: Run): void => {
    const date = toLocalDate(this.#now());
    const before = this.#readScore();
    this.#rewards = [...this.#rewards, ...this.#progress.change((save) => add(save, this.counted, run, date))];
    const after = this.#readScore();
    this.#best = after === null ? null : { score: after, isNew: after > (before ?? 0) };
    if (run.result === 'cleared' || this.#best?.isNew) void this.#protection.ask();
  };

  #readScore(): number | null {
    const state = this.#progress.getState();
    return state.phase === 'ready' ? readScore(state.save, this.counted) : null;
  }
}
