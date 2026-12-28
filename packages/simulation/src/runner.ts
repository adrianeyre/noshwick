import { TICKS_PER_SECOND } from './physics.ts';
import { NO_DRAG, type Drag, type SimulationState } from './simulation.ts';

/** After a long pause, carry on from where the game was instead of racing to catch up. */
const MOST_STEPS_PER_FRAME = 5;

/** Something that steers by itself, such as the Bot. */
export interface Pilot {
  steer(state: SimulationState): Drag;
}

/** Something to play step by step: a Level, or a run of Endless. */
export interface Playable {
  readonly state: SimulationState;
  step(drag?: Drag): void;
  /** Releases the physics engine's memory. It can't be played afterwards. */
  free(): void;
}

/** Plays a simulation in real time, turning frames of any length into fixed steps. */
export class Runner {
  readonly #simulation: Playable;
  readonly #pilot: Pilot | undefined;
  /** Steps that are due but not yet played, including part of one. */
  #due = 0;
  #drag: Drag = NO_DRAG;

  /** A pilot steers every step instead of the drags, so its run is the same at any frame rate. */
  constructor(simulation: Playable, pilot?: Pilot) {
    this.#simulation = simulation;
    this.#pilot = pilot;
  }

  /** How far this frame is between the last two steps, from 0 to 1. */
  get between(): number {
    return this.#simulation.state.result === 'playing' ? this.#due : 1;
  }

  /** Plays the steps due in one frame. A drag made in a frame too short for a step waits for the next. */
  advance(seconds: number, drag: Drag = NO_DRAG): void {
    this.#drag = { x: this.#drag.x + drag.x, z: this.#drag.z + drag.z };
    this.#due += seconds * TICKS_PER_SECOND;
    const steps = Math.floor(this.#due);
    this.#due -= steps;
    for (let step = 0; step < Math.min(steps, MOST_STEPS_PER_FRAME); step += 1) {
      this.#simulation.step(this.#pilot ? this.#pilot.steer(this.#simulation.state) : this.#drag);
      this.#drag = NO_DRAG;
    }
  }
}
