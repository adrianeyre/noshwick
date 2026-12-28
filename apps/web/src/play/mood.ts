import type { SimulationState } from '@noshwick/simulation';
import { smoothingShare } from './view.ts';

// What Nosh feels. It only reads the state of play and never changes it (ADR-0001), so a Level goes the same way whatever
// face Nosh makes.

/** How Nosh looks at one moment. Everything is 0 at rest. */
export interface Face {
  /** How much wider the crust is, from -1 to 1. */
  readonly swell: number;
  /** How much higher it stands, from -1 to 1. */
  readonly rise: number;
  /** How high the waves are that run around it, from 0 to 1, and how far they have run, in radians. */
  readonly ripple: number;
  readonly turn: number;
  /** How far it reaches to one side, from 0 to 1, and to which, in radians from the right towards the front. */
  readonly lean: number;
  readonly towards: number;
  /** Radians that the crimps are turned. */
  readonly shiver: number;
  /** How far the tongue is out, from 0 to 1, and how far to the right of the front it is, in radians. */
  readonly tongue: number;
  readonly aim: number;
  /** How bright the crust is, and how pale, from 0 to 1. */
  readonly glow: number;
  readonly pale: number;
}

const REST: Face = { swell: 0, rise: 0, ripple: 0, turn: 0, lean: 0, towards: 0, shiver: 0, tongue: 0, aim: 0, glow: 0, pale: 0 };

export const FEELINGS = ['swallow', 'lick', 'combo', 'grow', 'shrink', 'miss', 'clear', 'fail'] as const;
export type Feeling = (typeof FEELINGS)[number];

interface Gesture {
  /** Seconds, or Infinity to go on until something else happens. */
  readonly length: number;
  /** A gesture is only cut short by one that matters at least as much. */
  readonly weight: number;
  /** The face after some seconds. */
  readonly at: (time: number) => Partial<Face>;
  /** The time whose face says it all, for players who prefer less motion. */
  readonly pose: number;
}

/** Goes from 0 to 1 and back in some seconds. */
const swing = (time: number, length: number) => (time <= 0 || time >= length ? 0 : Math.sin((time / length) * Math.PI));
const LICK = 0.8;
const lick = (time: number): Partial<Face> => ({ tongue: 0.75 * Math.min(1, 1.6 * swing(time, LICK)), aim: -0.75 + 1.5 * Math.min(1, Math.max(0, time / LICK)), rise: 0.15 * swing(time, LICK) });

const GESTURES: Readonly<Record<Feeling, Gesture>> = {
  // A gulp: the crust is drawn together and stands up.
  swallow: { length: 0.3, weight: 1, pose: 0.15, at: (time) => ({ swell: -0.8 * swing(time, 0.3), rise: 0.8 * swing(time, 0.3) }) },
  lick: { length: LICK, weight: 0, pose: 0.55, at: lick },
  combo: { length: 1, weight: 2, pose: 0.4, at: (time) => ({ ripple: Math.min(1, 1.5 * swing(time, 1)), turn: time * 9, swell: 0.3 * swing(time, 1), rise: 0.25 * swing(time, 1) }) },
  // Fills up like a loaf in the oven, and then licks its lips.
  grow: { length: 1.5, weight: 4, pose: 0.4, at: (time) => ({ swell: swing(time, 1), rise: swing(time, 1), glow: 1.3 * swing(time, 1.2), ...(time > 0.8 && { tongue: swing(time - 0.8, 0.7), aim: 0.25 }) }) },
  shrink: { length: Infinity, weight: 5, pose: 2, at: (time) => ({ swell: -0.8, rise: -0.45, pale: 0.75, shiver: 0.035 * Math.sin(time * 38) * Math.exp(-time * 1.4) }) },
  // Reaches for what stayed out, and then sinks.
  miss: { length: 1.1, weight: 3, pose: 0.3, at: (time) => (time < 0.4 ? { lean: swing(time + 0.1, 0.6) } : { rise: -0.6 * swing(time - 0.4, 0.7), swell: 0.3 * swing(time - 0.4, 0.7), tongue: 0.4 * swing(time - 0.4, 0.7) }) },
  clear: { length: Infinity, weight: 9, pose: 0, at: (time) => ({ ripple: 0.55, turn: time * 6, swell: 0.35, rise: 0.45, tongue: 1, aim: 0.3 + 0.3 * Math.sin(time * 5), glow: 0.35 }) },
  fail: { length: Infinity, weight: 9, pose: 2, at: (time) => ({ rise: -0.65, swell: 0.4 + 0.12 * Math.sin(time * 1.3), pale: 0.55, tongue: 0.85, aim: 0.55 }) },
};

/** Seconds in which most of the way to the next face is covered. */
const EASE = 0.045;
/** The same for how bright and how pale the crust is, slowly enough that nothing can make it flash. */
const EASE_LIGHT = 0.4;
/** Seconds without moving after which Nosh starts to idle, and of one round of what it then does. */
export const IDLE_AFTER = 2.5;
const IDLE_ROUND = 7;
/** Seconds after a swallow at which it licks its lips, and the fewest between two licks. */
const SAVOUR = 0.55;
const LICK_AGAIN = 4;
/** The fewest seconds between two near misses. */
const MISS_AGAIN = 1.5;
/** Radii in a second below which the hole stands still. */
const STANDS = 0.05;
/** How far the opening must have been under something, as a share of half its width, and how far off it must be again. */
const UNDER = 0.25;
const CLEAR_OF = 1.05;
/** How near a bomb must have come, in radii from the rim, for its passing to be a relief. */
const CLOSE_SHAVE = 0.35;

/** Seconds that a gesture lasts, or Infinity if it goes on until something else happens. */
export const lengthOf = (feeling: Feeling): number => GESTURES[feeling].length;

/** Breathes, licks its lips and yawns, one after another. */
function idle(time: number): Partial<Face> {
  const at = time % IDLE_ROUND;
  const breath = 0.5 - 0.5 * Math.cos(time * 2.2);
  const yawn = swing(at - 4.2, 1.8);
  return { swell: 0.35 * breath + 0.6 * yawn, rise: 0.2 * breath - 0.45 * yawn, ...(at > 1.6 && at < 1.6 + LICK && lick(at - 1.6)), ...(yawn > 0 && { tongue: 0.45 * yawn, aim: 0 }) };
}

/** What something that is still standing can be to Nosh, or null if Nosh doesn't care. */
function missable({ objects, hole }: SimulationState, index: number): { readonly isClose: boolean; readonly isGone: boolean; readonly towards: number } | null {
  const { phase, isHidden, isCarried, position: [x, , z], spec: { size: [width, , depth], pickup } } = objects[index]!;
  if (phase !== 'standing' || isHidden || isCarried || (pickup && pickup.type !== 'bomb')) return null;
  const half = Math.max(width, depth) / 2;
  const [across, along] = [x - hole.x, z - hole.z];
  // Most of a Level is far away.
  const furthest = hole.radius * 2 + half * 2;
  if (Math.abs(across) > furthest || Math.abs(along) > furthest) return { isClose: false, isGone: true, towards: 0 };
  const away = Math.hypot(across, along) - hole.radius;
  const [near, off] = pickup ? [half + CLOSE_SHAVE * hole.radius, half + CLOSE_SHAVE * 1.6 * hole.radius] : [half * (1 - 2 * UNDER), half * CLEAR_OF];
  return { isClose: away < near, isGone: away > off, towards: Math.atan2(along, across) };
}

/** Follows play and decides which face Nosh makes. */
export class Mood {
  readonly #still: boolean;
  #seen: SimulationState | null = null;
  /** The objects that the hole is almost swallowing, or bombs that it is beside. */
  readonly #close = new Set<number>();
  #feeling: Feeling | null = null;
  #time = 0;
  #strength = 1;
  #towards = 0;
  #sinceMoved = 0;
  #sinceMiss = Infinity;
  #sinceLick = Infinity;
  #sinceSwallow = Infinity;
  #face = REST;

  /** `still` is for players who prefer less motion: Nosh then takes poses. */
  constructor(still: boolean) {
    this.#still = still;
  }

  get feeling(): Feeling | 'idle' | null {
    return this.#feeling ?? (this.#sinceMoved > IDLE_AFTER ? 'idle' : null);
  }

  /** Takes in a moment of play. */
  watch(state: SimulationState): void {
    const before = this.#seen;
    if (state === before) return;
    this.#seen = state;
    if (!before || state.tick < before.tick) {
      this.#restart();
      return;
    }
    const { hole, result } = state;
    if (Math.hypot(hole.x - before.hole.x, hole.z - before.hole.z) > (STANDS * hole.radius * (state.tick - before.tick)) / 60) this.#sinceMoved = 0;
    if (result !== before.result && result !== 'playing') {
      this.feel(result === 'cleared' ? 'clear' : 'fail');
      return;
    }
    if (result !== 'playing') return;
    if (state.shrinkLeft > 0 && before.shrinkLeft === 0) this.feel('shrink');
    if (state.shrinkLeft === 0 && this.#feeling === 'shrink') this.#feeling = null;
    if (state.tier > before.tier || (state.endless?.wave ?? 1) > (before.endless?.wave ?? 1)) this.feel('grow');
    const towards = this.#findMiss(state);
    if (towards !== null && this.#sinceMiss > MISS_AGAIN) {
      this.#sinceMiss = 0;
      this.#towards = towards;
      this.feel('miss');
    }
    if (state.combo.multiplier > before.combo.multiplier) this.feel('combo', Math.min(1, 0.4 + 0.2 * (state.combo.multiplier - 1)));
    if (state.objects.some(({ phase, spec }, index) => phase === 'swallowed' && before.objects[index]?.phase !== 'swallowed' && !spec.pickup)) {
      this.#sinceSwallow = 0;
      this.feel('swallow');
    }
  }

  /** Starts a gesture, unless something that matters more is going on. */
  feel(feeling: Feeling, strength = 1): void {
    if (this.#feeling && GESTURES[this.#feeling].weight > GESTURES[feeling].weight) return;
    this.#feeling = feeling;
    this.#time = 0;
    this.#strength = strength;
  }

  /** The face after some more seconds. */
  advance(seconds: number): Face {
    this.#time += seconds;
    this.#sinceMiss += seconds;
    this.#sinceLick += seconds;
    this.#sinceMoved += seconds;
    const last = this.#sinceSwallow;
    this.#sinceSwallow += seconds;
    if (this.#feeling && this.#time >= GESTURES[this.#feeling].length) this.#feeling = null;
    if (last < SAVOUR && this.#sinceSwallow >= SAVOUR && this.#sinceLick > LICK_AGAIN && !this.#feeling) {
      this.#sinceLick = 0;
      this.feel('lick');
    }
    const wanted: Face = { ...REST, towards: this.#towards, ...this.#wish() };
    if (this.#still) this.#face = wanted;
    else {
      const [share, light] = [smoothingShare(seconds, EASE), smoothingShare(seconds, EASE_LIGHT)];
      const ease = (key: keyof Face, by = share) => this.#face[key] + (wanted[key] - this.#face[key]) * by;
      // What turns goes on at once, because half of a turn is another place.
      this.#face = {
        swell: ease('swell'), rise: ease('rise'), ripple: ease('ripple'), lean: ease('lean'), tongue: ease('tongue'), aim: ease('aim'), glow: ease('glow', light), pale: ease('pale', light),
        turn: wanted.turn, towards: wanted.towards, shiver: wanted.shiver,
      };
    }
    return this.#face;
  }

  #wish(): Partial<Face> {
    if (!this.#feeling) return this.#sinceMoved > IDLE_AFTER && !this.#still ? idle(this.#sinceMoved - IDLE_AFTER) : {};
    const { at, pose } = GESTURES[this.#feeling];
    const wish = at(this.#still ? pose : this.#time);
    return this.#feeling === 'combo' ? { ...wish, ripple: wish.ripple! * this.#strength } : wish;
  }

  /** Which way something is that the hole had almost swallowed, or a bomb that it only just missed, once it has left it behind. */
  #findMiss(state: SimulationState): number | null {
    let found: number | null = null;
    for (let index = 0; index < state.objects.length; index += 1) {
      const about = missable(state, index);
      if (about === null) this.#close.delete(index);
      else if (about.isClose) this.#close.add(index);
      else if (about.isGone && this.#close.delete(index)) found = about.towards;
    }
    return found;
  }

  #restart(): void {
    this.#close.clear();
    this.#feeling = null;
    this.#sinceMoved = 0;
    this.#sinceMiss = Infinity;
    this.#sinceLick = Infinity;
    this.#sinceSwallow = Infinity;
    this.#face = REST;
  }
}

/** Nosh outside a Level, where nothing happens unless it is told so. */
export const RESTING: Face = REST;
