import { type KeyboardEvent, useEffect, useId, useRef } from 'react';
import { DRAG_SPEED, isSteeringKey, Steering } from '../play/steering.ts';
import { text } from '../text.ts';
import { settings } from './settings.ts';

/** The hole's top speed at the first Tier, as it looks on a phone, in CSS pixels per second. */
const TOP_SPEED = 340;
/** Seconds in which the hole covers most of the way to where it was asked to go, about as in a Level. */
const EASING = 0.08;
/** Seconds that one frame counts for at most, as after the page was in the background. */
const LONGEST_FRAME = 0.05;

/** How far the pointer may move, in CSS pixels, and still make a tap. */
const TAP = 4;

const keep = (value: number, most: number) => Math.max(-most, Math.min(most, value));

/** Moves an element about in the one around it, for as long as there is anything to do. */
class Trial {
  readonly #steering = new Steering();
  readonly #hole: HTMLElement;
  #frame = 0;
  #last = 0;
  #aim = { x: 0, y: 0 };
  #at = { x: 0, y: 0 };

  constructor(hole: HTMLElement) {
    this.#hole = hole;
  }

  /** Changes what the player asks for, and starts moving. */
  steer(ask: (steering: Steering) => void): void {
    ask(this.#steering);
    if (this.#frame !== 0) return;
    this.#last = performance.now();
    this.#frame = requestAnimationFrame(this.#move);
  }

  /** Sends the hole to a point of the window, as a tap does in a Level. */
  headFor(x: number, y: number): void {
    const { left, top, width, height } = this.#hole.parentElement!.getBoundingClientRect();
    this.steer((steering) => steering.headFor(x - left - width / 2 - this.#aim.x, y - top - height / 2 - this.#aim.y));
  }

  stop(): void {
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
  }

  readonly #move = (now: number): void => {
    const seconds = Math.min(LONGEST_FRAME, Math.max(0, now - this.#last) / 1000);
    this.#last = now;
    const { x, z } = this.#steering.take(seconds, TOP_SPEED);
    const room = this.#hole.parentElement!;
    const [across, down] = [(room.clientWidth - this.#hole.offsetWidth) / 2, (room.clientHeight - this.#hole.offsetHeight) / 2];
    this.#aim = { x: keep(this.#aim.x + x, across), y: keep(this.#aim.y + z, down) };
    const share = 1 - Math.exp(-seconds / EASING);
    const step = { x: (this.#aim.x - this.#at.x) * share, y: (this.#aim.y - this.#at.y) * share };
    this.#at = { x: this.#at.x + step.x, y: this.#at.y + step.y };
    this.#hole.style.translate = `${this.#at.x.toFixed(1)}px ${this.#at.y.toFixed(1)}px`;
    const isMoving = x !== 0 || z !== 0 || seconds === 0 || Math.hypot(this.#aim.x - this.#at.x, this.#aim.y - this.#at.y) > 0.2;
    this.#frame = isMoving ? requestAnimationFrame(this.#move) : 0;
  };
}

/** A hole to steer beside the setting, so that the player feels a change at once. It is only a picture, and no Level. */
export function TrySteering({ sensitivity }: { sensitivity: number }) {
  const hole = useRef<HTMLDivElement>(null);
  const trial = useRef<Trial>(null);
  const pointer = useRef<{ readonly id: number; readonly x: number; readonly y: number; readonly moved: number }>(null);
  const label = useId();

  useEffect(() => {
    trial.current = new Trial(hole.current!);
    return () => trial.current?.stop();
  }, []);
  useEffect(() => {
    trial.current?.steer((steering) => {
      steering.sensitivity = sensitivity;
    });
  }, [sensitivity]);

  const onKey = (event: KeyboardEvent, isDown: boolean) => {
    if (event.ctrlKey || event.metaKey || event.altKey || !isSteeringKey(event.code, settings.get().shortcuts)) return;
    event.preventDefault();
    trial.current?.steer((steering) => (isDown ? steering.press(event.code) : steering.release(event.code)));
  };
  return (
    <div className="trial">
      <p id={label}>{text.settings.tryIt}</p>
      {/* Screen readers must pass on the arrow keys here, which is what this role asks for. */}
      <div
        className="ground"
        role="application"
        aria-labelledby={label}
        tabIndex={0}
        data-testid="try-steering"
        // Firefox is content when only its edge is in sight.
        onFocus={({ currentTarget }) => currentTarget.scrollIntoView({ block: 'nearest' })}
        onKeyDown={(event) => onKey(event, true)}
        onKeyUp={(event) => onKey(event, false)}
        onBlur={() => trial.current?.steer((steering) => steering.letGo())}
        onPointerDown={(event) => {
          if (pointer.current || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: 0 };
        }}
        onPointerMove={({ pointerId, clientX, clientY }) => {
          const last = pointer.current;
          if (last?.id !== pointerId) return;
          trial.current?.steer((steering) => steering.drag((clientX - last.x) * DRAG_SPEED, (clientY - last.y) * DRAG_SPEED));
          pointer.current = { id: pointerId, x: clientX, y: clientY, moved: last.moved + Math.hypot(clientX - last.x, clientY - last.y) };
        }}
        onPointerUp={({ pointerId, clientX, clientY }) => {
          const last = pointer.current;
          if (last?.id === pointerId && last.moved <= TAP) trial.current?.headFor(clientX, clientY);
        }}
        onLostPointerCapture={() => {
          pointer.current = null;
        }}
      >
        <div className="hole" ref={hole} />
      </div>
    </div>
  );
}
