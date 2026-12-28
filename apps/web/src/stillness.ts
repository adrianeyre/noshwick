import { useSyncExternalStore } from 'react';
import { settings } from './settings/settings.ts';

const device = () => window.matchMedia('(prefers-reduced-motion: reduce)');

/** Whether the player has asked their device for less motion. */
export function deviceAsksForStillness(): boolean {
  return device().matches;
}

/** Whether to leave out movement. The device decides until the player does. */
export function prefersStillness(): boolean {
  const { motion } = settings.get();
  return motion === 'device' ? deviceAsksForStillness() : motion === 'reduced';
}

/** Calls back when either the player or their device changes it. Any other setting may call back too. */
export function subscribeToStillness(listener: () => void): () => void {
  const asked = device();
  asked.addEventListener('change', listener);
  const stop = settings.subscribe(listener);
  return () => {
    asked.removeEventListener('change', listener);
    stop();
  };
}

/** Like `prefersStillness`, and draws again when it changes. */
export function useStillness(): boolean {
  return useSyncExternalStore(subscribeToStillness, prefersStillness);
}

export function useDeviceStillness(): boolean {
  return useSyncExternalStore(subscribeToStillness, deviceAsksForStillness);
}
