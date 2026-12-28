import { useSyncExternalStore } from 'react';
import { getMyLevels, type MyLevelsState } from './store.ts';

export function useMyLevels(): MyLevelsState {
  const levels = getMyLevels();
  return useSyncExternalStore(levels.subscribe, levels.getState);
}
