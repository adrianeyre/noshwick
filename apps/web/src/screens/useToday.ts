import { useSyncExternalStore } from 'react';
import { toLocalDate } from '../progress/days.ts';

/** Milliseconds between looks at the clock while the page is open. */
const LOOK_AGAIN = 30_000;

function subscribe(listener: () => void): () => void {
  const timer = setInterval(listener, LOOK_AGAIN);
  // A phone stops timers while it sleeps.
  document.addEventListener('visibilitychange', listener);
  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', listener);
  };
}

/** The player's calendar date, which changes at midnight even if the page stays open. */
export function useToday(): string {
  return useSyncExternalStore(subscribe, () => toLocalDate(new Date()));
}
