import { useSyncExternalStore } from 'react';

const query = () => window.matchMedia('(min-width: 44rem)');
const subscribe = (listener: () => void) => {
  const wide = query();
  wide.addEventListener('change', listener);
  return () => wide.removeEventListener('change', listener);
};

/** Whether the first picture of the Map has room for a phone beside its words. style.css asks the same. */
export const useIsWide = (): boolean => useSyncExternalStore(subscribe, () => query().matches);
