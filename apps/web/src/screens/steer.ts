import type { KeyboardEvent } from 'react';
import { moveFocus, type Way } from '../menu-pad.ts';

const ARROWS: Readonly<Record<string, Way>> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

/** Lets the arrow keys move between the links and buttons of a part of the page, as a gamepad does everywhere. */
export function steer(event: KeyboardEvent): void {
  const way = ARROWS[event.key];
  if (!way || event.ctrlKey || event.metaKey || event.altKey || !(event.target instanceof HTMLElement) || !event.target.matches('a, button')) return;
  if (moveFocus(event.currentTarget, way)) event.preventDefault();
}
