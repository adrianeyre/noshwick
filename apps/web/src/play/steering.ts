import type { Drag } from '@noshwick/simulation';

/** A direction along the ground, from 0 to 1 long. East is +x and south, towards the camera, is +z. */
export interface Direction {
  readonly x: number;
  readonly z: number;
}

const STILL: Direction = { x: 0, z: 0 };

/** By position rather than letter, so that WASD keeps its shape on every keyboard layout. */
const KEYS: Readonly<Record<string, Direction>> = {
  ArrowUp: { x: 0, z: -1 },
  ArrowDown: { x: 0, z: 1 },
  ArrowLeft: { x: -1, z: 0 },
  ArrowRight: { x: 1, z: 0 },
  KeyW: { x: 0, z: -1 },
  KeyS: { x: 0, z: 1 },
  KeyA: { x: -1, z: 0 },
  KeyD: { x: 1, z: 0 },
};

/** A resting stick is rarely exactly in the middle, and a worn one may never quite reach the edge. */
const STICK_REST = 0.15;
const STICK_EDGE = 0.9;

/** Turns a stick's position into a direction. Tilting it further steers faster, up to top speed. */
export function readStick(x: number, z: number): Direction {
  const tilt = Math.hypot(x, z);
  if (tilt <= STICK_REST) return STILL;
  const length = Math.min(1, (tilt - STICK_REST) / (STICK_EDGE - STICK_REST));
  return { x: (x / tilt) * length, z: (z / tilt) * length };
}

/** Without `letters` only the arrow keys steer, because speech control and some keyboards press letters by accident. */
export function isSteeringKey(code: string, letters = true): boolean {
  return Object.hasOwn(KEYS, code) && (letters || code.startsWith('Arrow'));
}

/** How far the hole moves for each part of the screen dragged. At 1 it stays under the finger. Chosen in Phase 0. */
export const DRAG_SPEED = 1.5;

/** Collects steering from every kind of input at once, so that a player can change between them at any time. */
export class Steering {
  /** The gamepad's stick or direction buttons. */
  stick: Direction = STILL;
  /** What the player chose in the settings, where 1 is the usual. */
  sensitivity = 1;
  readonly #held = new Set<string>();
  #dragged = STILL;
  /** What is left of the way to where the player tapped, in metres. */
  #ahead = STILL;

  /** Adds a drag by finger or mouse, in metres along the ground. */
  drag(x: number, z: number): void {
    this.#dragged = { x: this.#dragged.x + x, z: this.#dragged.z + z };
  }

  /** Sends the hole to a place some metres away, at the speed of a key, until the player steers in another way. */
  headFor(x: number, z: number): void {
    this.#ahead = { x, z };
  }

  press(code: string): void {
    if (isSteeringKey(code)) this.#held.add(code);
  }

  release(code: string): void {
    this.#held.delete(code);
  }

  /** Lets go of everything, for when the browser won't report what the player does. */
  letGo(): void {
    this.#held.clear();
    this.#dragged = STILL;
    this.#ahead = STILL;
    this.stick = STILL;
  }

  /**
   * How far to drag the hole for a frame, given how fast keys and sticks move it in metres per second. That is
   * already its top speed, so a sensitivity above 1 changes only drags.
   */
  take(seconds: number, speed: number): Drag {
    let { x, z } = this.stick;
    for (const code of this.#held) {
      const key = KEYS[code]!;
      x += key.x;
      z += key.z;
    }
    // Two keys, or a key and the stick, are no faster than one.
    const distance = (speed * Math.min(1, this.sensitivity) * seconds) / Math.max(1, Math.hypot(x, z));
    const drag = { x: this.#dragged.x * this.sensitivity + x * distance, z: this.#dragged.z * this.sensitivity + z * distance };
    this.#dragged = STILL;
    if (drag.x !== 0 || drag.z !== 0) this.#ahead = STILL;
    const left = Math.hypot(this.#ahead.x, this.#ahead.z);
    if (left === 0) return drag;
    const share = Math.min(1, distance / left);
    const step = { x: this.#ahead.x * share, z: this.#ahead.z * share };
    this.#ahead = share === 1 ? STILL : { x: this.#ahead.x - step.x, z: this.#ahead.z - step.z };
    return step;
  }
}
