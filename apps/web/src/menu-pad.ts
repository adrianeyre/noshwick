import { readStick } from './play/steering.ts';

/** Buttons of a standard gamepad. */
const CONFIRM = 0;
const BACK = 1;
const BUTTONS = { up: 12, down: 13, left: 14, right: 15 } as const;
export type Way = keyof typeof BUTTONS;
const WAYS = Object.keys(BUTTONS) as Way[];

/** Milliseconds for which a direction is held before it repeats, and between repeats. */
const FIRST_REPEAT = 450;
const REPEAT = 160;

const FOCUSABLE = 'a[href], button:not(:disabled), select:not(:disabled), input:not(:disabled), summary';

interface Box {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** The nearest box in a direction from another, or -1. One that is straight ahead is preferred to one that is off to a side. */
export function findNext(from: Box, others: readonly Box[], way: Way): number {
  const isAcross = way === 'left' || way === 'right';
  const sign = way === 'right' || way === 'down' ? 1 : -1;
  const middle = ({ left, right, top, bottom }: Box) => ({ x: (left + right) / 2, y: (top + bottom) / 2 });
  const start = middle(from);
  let best = -1;
  let least = Infinity;
  for (const [index, other] of others.entries()) {
    const end = middle(other);
    const ahead = sign * (isAcross ? end.x - start.x : end.y - start.y);
    if (ahead < 4) continue;
    // Boxes that overlap from the side are straight ahead, however wide they are.
    const aside = isAcross ? Math.max(0, other.top - from.bottom, from.top - other.bottom) : Math.max(0, other.left - from.right, from.left - other.right);
    const off = Math.abs(isAcross ? end.y - start.y : end.x - start.x);
    // Going sideways never changes the row.
    if (isAcross && aside > 0) continue;
    const cost = ahead + aside * 3 + off * 0.3;
    if (cost < least) [best, least] = [index, cost];
  }
  return best;
}

/** Where something is on the page. The footer covers the bottom of the window, but belongs at the end of the page. */
function boxOf(element: HTMLElement): Box {
  const { left, right, top, bottom } = element.getBoundingClientRect();
  if (!element.closest('.site-footer[data-pinned=true]')) return { left, right, top, bottom };
  const below = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
  return { left, right, top: top + below, bottom: bottom + below };
}

/** Moves the focus to whatever is nearest in a direction. Returns whether there was anything. */
export function moveFocus(root: ParentNode, way: Way): boolean {
  const all = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((each) => each.getClientRects().length > 0 && !each.matches('.skip-link'));
  const { activeElement } = document;
  const from = all.find((each) => each === activeElement);
  const target = from ? all[findNext(boxOf(from), all.map(boxOf), way)] : (all.find((each) => each.matches('[data-first]')) ?? all[0]);
  // The browser then shows where the focus is, as it does for the keyboard.
  (target as { focus(options: object): void } | undefined)?.focus({ focusVisible: true });
  return target !== undefined;
}

/** How many of a slider's steps to take at once, so that a long one doesn't take for ever and a short one can still be set exactly. */
function stepsOf({ min, max, step }: HTMLInputElement): number {
  return Math.max(1, Math.round((Number(max) - Number(min)) / Number(step) / 72));
}

/** Changes a slider or a list of choices, which take left and right for themselves. */
function adjust(element: Element | null, way: Way): boolean {
  const by = way === 'right' ? 1 : way === 'left' ? -1 : 0;
  if (by === 0) return false;
  if (element instanceof HTMLInputElement && element.type === 'range') {
    element.stepUp(by * stepsOf(element));
    element.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  }
  if (element instanceof HTMLSelectElement) {
    element.selectedIndex = Math.min(element.options.length - 1, Math.max(0, element.selectedIndex + by));
    element.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }
  return false;
}

function goBack(dialog: HTMLDialogElement | null): void {
  if (dialog) {
    if ('requestClose' in dialog) dialog.requestClose();
    else (dialog as HTMLDialogElement).close();
  } else {
    // A screen that was opened from somewhere in particular has a link back to it.
    const back = document.querySelector<HTMLAnchorElement>('a[data-back]');
    if (back) back.click();
    else if (window.location.hash.length > 1) window.location.hash = '';
  }
}

/**
 * Lets a gamepad use every screen: a direction moves the focus, the bottom button presses, and the right one goes
 * back. While a Level is being played only its dialogs are used like this, because steering needs the stick.
 */
export function listenToMenuPad({ dialogsOnly = false }: { dialogsOnly?: boolean } = {}): void {
  // Some browsers leave gamepads out of pages without HTTPS.
  if (!('getGamepads' in navigator)) return;
  // Whatever is held when the page opens doesn't count.
  let held = { confirm: true, back: true, way: null as Way | null };
  let repeatAt = Infinity;
  const read = (now: number) => {
    requestAnimationFrame(read);
    const pads = navigator.getGamepads().filter((each) => each?.connected);
    const pad = pads.find((each) => each?.mapping === 'standard') ?? pads[0];
    if (!pad) return;
    const pressed = (button: number) => pad.buttons[button]?.pressed ?? false;
    const stick = readStick(pad.axes[0] ?? 0, pad.axes[1] ?? 0);
    const tilted = Math.hypot(stick.x, stick.z) < 0.5 ? null : Math.abs(stick.x) > Math.abs(stick.z) ? (stick.x > 0 ? 'right' : 'left') : stick.z > 0 ? 'down' : 'up';
    const next = { confirm: pressed(CONFIRM), back: pressed(BACK), way: WAYS.find((way) => pressed(BUTTONS[way])) ?? tilted };
    const isNew = next.way !== held.way;
    const moves = next.way !== null && (isNew || now >= repeatAt);
    if (moves) repeatAt = now + (isNew ? FIRST_REPEAT : REPEAT);
    const [confirms, returns] = [next.confirm && !held.confirm, next.back && !held.back];
    held = next;
    if (!moves && !confirms && !returns) return;

    const dialog = [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')].at(-1) ?? null;
    const root = dialog ?? (dialogsOnly || document.querySelector('.scene') ? null : document.body);
    if (!root) return;
    if (moves && !adjust(document.activeElement, next.way!)) moveFocus(root, next.way!);
    if (confirms && document.activeElement instanceof HTMLElement && root.contains(document.activeElement)) document.activeElement.click();
    if (returns) goBack(dialog);
  };
  requestAnimationFrame(read);
}
