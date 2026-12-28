import { useEffect, type RefObject } from 'react';
import { settings } from '../settings/settings.ts';
import type { Game } from './game.ts';
import { isSteeringKey, readStick } from './steering.ts';
import { cameraDistance, dragToGround, groundAt, type Overview } from './view.ts';

/** Buttons of a standard gamepad. */
const START = 9;
const UP = 12;
const DOWN = 13;
const LEFT = 14;
const RIGHT = 15;

/** The most pixels and milliseconds between touching and letting go that still make a tap. A finger is never quite still. */
const TAP = { mouse: 2, other: 8, time: 500 };

/** CSS touch-action covers most browsers. Older versions of Safari also need this. */
function prevent(event: Event): void {
  if (event.cancelable) event.preventDefault();
}

/**
 * Steers by the first finger, or the mouse, dragged across the element. A tap sends the hole to that place, for players who
 * can't drag (WCAG 2.5.7). Other fingers are ignored, and the browser never scrolls, zooms or refreshes instead.
 */
function listenToPointer(element: HTMLElement, game: Game, view: RefObject<Overview>, signal: AbortSignal): void {
  let pointer: number | null = null;
  let x = 0;
  let y = 0;
  let start = { x: 0, y: 0, time: 0 };
  let isTap = false;
  const up = (event: PointerEvent) => {
    if (event.pointerId === pointer) pointer = null;
  };
  const lift = (event: PointerEvent) => {
    if (event.pointerId === pointer && isTap && event.timeStamp - start.time <= TAP.time && game.playable) {
      const { left, top, width, height } = element.getBoundingClientRect();
      const place = groundAt(view.current, { x: event.clientX - left, y: event.clientY - top }, { width, height });
      const { hole } = game.state;
      if (place) game.steering.headFor(place.x - hole.x, place.z - hole.z);
    }
    up(event);
  };
  element.addEventListener(
    'pointerdown',
    (event) => {
      if (pointer !== null || event.button !== 0) return;
      pointer = event.pointerId;
      x = event.clientX;
      y = event.clientY;
      start = { x, y, time: event.timeStamp };
      isTap = true;
      // Keeps the drag going when it leaves the element or passes over a button.
      element.setPointerCapture(pointer);
    },
    { signal },
  );
  element.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerId !== pointer) return;
      if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > (event.pointerType === 'mouse' ? TAP.mouse : TAP.other)) isTap = false;
      if (game.playable) {
        const { clientWidth, clientHeight } = element;
        const distance = cameraDistance(game.state.hole.radius, clientWidth / clientHeight);
        const drag = dragToGround({ x: event.clientX - x, y: event.clientY - y }, distance, clientHeight);
        game.steering.drag(drag.x, drag.z);
      }
      x = event.clientX;
      y = event.clientY;
    },
    { signal },
  );
  element.addEventListener('pointerup', lift, { signal });
  element.addEventListener('pointercancel', up, { signal });
  element.addEventListener('lostpointercapture', up, { signal });
  element.addEventListener('contextmenu', prevent, { signal });
  element.addEventListener('touchmove', prevent, { passive: false, signal });
  element.addEventListener('gesturestart', prevent, { signal });
}

function listenToKeys(game: Game, signal: AbortSignal): void {
  window.addEventListener(
    'keydown',
    (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const { shortcuts } = settings.get();
      // In a list of choices, letters find a choice.
      if (shortcuts && event.code === 'KeyP' && !event.repeat && !(event.target instanceof HTMLSelectElement)) {
        if (game.getStatus().paused) game.resume();
        else game.pause();
        return;
      }
      if (!game.playable) return;
      if (event.key === 'Escape') {
        // Or the same key press would go on to close the dialog that it opens.
        event.preventDefault();
        game.pause();
      } else if (isSteeringKey(event.code, shortcuts)) {
        event.preventDefault();
        game.steering.press(event.code);
      }
    },
    { signal },
  );
  window.addEventListener('keyup', (event) => game.steering.release(event.code), { signal });
}

/** Reads the gamepad once a frame, because browsers send no events for it. Dialogs are used through menu-pad.ts. */
function listenToGamepad(game: Game, signal: AbortSignal): void {
  // Some browsers leave gamepads out of pages without HTTPS, such as a phone opening `pnpm dev`.
  if (!('getGamepads' in navigator)) return;
  let held = { start: true };
  const read = () => {
    if (signal.aborted) return;
    requestAnimationFrame(read);
    const pads = navigator.getGamepads().filter((each) => each?.connected);
    // Other devices, such as pedals, can call themselves gamepads too.
    const pad = pads.find((each) => each?.mapping === 'standard') ?? pads[0];
    if (!pad) {
      // It may have been unplugged while its stick was tilted.
      game.steering.stick = readStick(0, 0);
      return;
    }
    const pressed = (button: number) => pad.buttons[button]?.pressed ?? false;
    const now = { start: pressed(START) };
    if (now.start && !held.start) {
      if (game.getStatus().paused) game.resume();
      else game.pause();
    }
    held = now;
    if (!game.playable) return;
    const x = Number(pressed(RIGHT)) - Number(pressed(LEFT));
    const z = Number(pressed(DOWN)) - Number(pressed(UP));
    game.steering.stick = x === 0 && z === 0 ? readStick(pad.axes[0] ?? 0, pad.axes[1] ?? 0) : readStick(x, z);
  };
  requestAnimationFrame(read);
}

/** Pauses as soon as the player looks away, so the Level is waiting for them when they return. */
function pauseWhenAway(game: Game, signal: AbortSignal): void {
  const pause = () => game.pause();
  window.addEventListener('blur', pause, { signal });
  window.addEventListener('pagehide', pause, { signal });
  document.addEventListener('visibilitychange', () => document.hidden && pause(), { signal });
  if (document.hidden) pause();
}

/** Connects every kind of input to a game at once. */
export function useControls(surface: RefObject<HTMLElement | null>, game: Game, view: RefObject<Overview>): void {
  useEffect(() => {
    const element = surface.current;
    if (!element) return undefined;
    const listeners = new AbortController();
    listenToPointer(element, game, view, listeners.signal);
    listenToKeys(game, listeners.signal);
    listenToGamepad(game, listeners.signal);
    pauseWhenAway(game, listeners.signal);
    return () => listeners.abort();
  }, [surface, game, view]);
}
