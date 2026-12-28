import type { LevelFile, ObjectState, SimulationState } from '@noshwick/simulation';
import { TICKS_PER_SECOND } from '@noshwick/simulation';
import { viewScale } from './view.ts';

// Some mechanics don't say what they are doing, so what is worth hearing is found in how things move. Nothing here changes
// the simulation.

/** What can be heard of the mechanics that only move objects. */
export type Noise = 'honk' | 'startle' | 'topple';

/** Seconds before the same noise is heard again. */
const AGAIN: Readonly<Record<Noise, number>> = { honk: 4, startle: 2.5, topple: 1 };
/** How near a vehicle is when it honks, in metres for a hole with a radius of 1 m, and seconds until it would arrive. */
const HONKS_WITHIN = 4;
const HONKS_BEFORE = 1.6;
/** How directly it must be coming, as a cosine. */
const HEADS_FOR = 0.8;
/** Metres per second at which an animal runs instead of being pushed, as a share of its own speed. */
const RUNS = 0.3;
/** Metres per second at which something in a stack is coming down, and how near that is heard. */
const COMES_DOWN = 0.8;
const NEARBY = 6;

/** Metres that something moved in the last step, over the ground and downwards, in metres per second. */
function speedOf({ position, previous }: ObjectState) {
  const [x, y, z] = position.map((value, axis) => (value - previous.position[axis]!) * TICKS_PER_SECOND) as [number, number, number];
  return { x, z, down: -y, along: Math.hypot(x, z) };
}

export class MechanicEars {
  readonly #vehicles: ReadonlySet<string>;
  readonly #animals: ReadonlyMap<string, number>;
  readonly #hasStacks: boolean;
  readonly #lastHeard = new Map<Noise, number>();
  /** The animals that are running, and what has already come down. */
  readonly #running = new Set<number>();
  readonly #fallen = new Set<number>();

  constructor({ mechanics = [] }: Pick<LevelFile, 'mechanics'>) {
    this.#vehicles = new Set(mechanics.flatMap((each) => (each.type === 'traffic' ? each.vehicles : [])));
    this.#animals = new Map(mechanics.flatMap((each) => (each.type === 'flee' ? Object.entries(each.animals).map(([kind, { speed }]) => [kind, speed] as const) : [])));
    this.#hasStacks = mechanics.some(({ type }) => type === 'topple');
  }

  /** What is to be heard at a moment of play. */
  listen(state: SimulationState): readonly Noise[] {
    if (this.#vehicles.size === 0 && this.#animals.size === 0 && !this.#hasStacks) return [];
    const noises = new Set<Noise>();
    const scale = viewScale(state.hole.radius);
    state.objects.forEach((object, index) => {
      if (object.phase !== 'standing') return;
      const [across, along] = [state.hole.x - object.position[0], state.hole.z - object.position[2]];
      const away = Math.hypot(across, along);
      const gap = away - state.hole.radius - Math.max(object.spec.size[0], object.spec.size[2]) / 2;
      const { kind, raised } = object.spec;
      if (this.#vehicles.has(kind) && gap > 0 && gap < HONKS_WITHIN * scale) {
        const speed = speedOf(object);
        const towards = (speed.x * across + speed.z * along) / away;
        if (towards > HEADS_FOR * speed.along && speed.along > 0.5 && gap / towards < HONKS_BEFORE) noises.add('honk');
      }
      const runs = this.#animals.get(kind);
      if (runs !== undefined) {
        const isRunning = speedOf(object).along > runs * RUNS;
        if (!isRunning) this.#running.delete(index);
        else if (!this.#running.has(index)) {
          this.#running.add(index);
          if (gap < NEARBY * scale) noises.add('startle');
        }
      }
      if (this.#hasStacks && raised && !this.#fallen.has(index) && speedOf(object).down > COMES_DOWN) {
        this.#fallen.add(index);
        if (gap < NEARBY * scale) noises.add('topple');
      }
    });
    return [...noises].filter((noise) => {
      if (state.tick - (this.#lastHeard.get(noise) ?? -Infinity) < AGAIN[noise] * TICKS_PER_SECOND) return false;
      this.#lastHeard.set(noise, state.tick);
      return true;
    });
  }
}
