import { settings } from './settings/settings.ts';

/** Whether this browser can make the device vibrate. Safari can't, and computers have nothing to do it with. */
export function canVibrate(): boolean {
  return 'vibrate' in navigator && window.matchMedia('(pointer: coarse)').matches;
}

/** Vibrates for some milliseconds, or in a pattern of on and off, unless the player has turned that off. */
export function vibrate(pattern: number | readonly number[]): void {
  if (settings.get().haptics && canVibrate()) navigator.vibrate(typeof pattern === 'number' ? pattern : [...pattern]);
}
