import { useMemo, useSyncExternalStore } from 'react';
import type { Save } from '../progress/save.ts';
import { getProgress, type ProgressState } from '../progress/store.ts';
import { unlock, unlocked } from '../unlocked.ts';

export function useProgress(): ProgressState {
  const progress = getProgress();
  return useSyncExternalStore(progress.subscribe, progress.getState);
}

/** The player's progress on a screen that opens only once it has been read. */
export function useSave(): Save {
  const state = useProgress();
  if (state.phase !== 'ready') throw new Error('This screen needs the save to be ready');
  return state.save;
}

/** Whether everything is unlocked, whatever the save says. */
export function useEverything(): boolean {
  return useSyncExternalStore(unlocked.subscribe, () => unlocked.getState().isOn);
}

/** What the player can use now: their progress, with whatever is unlocked. The save itself is what counts and is exported. */
export function useBelongings(): Pick<Save, 'album' | 'cosmetics' | 'avatar'> {
  const save = useSave();
  const state = useSyncExternalStore(unlocked.subscribe, unlocked.getState);
  return useMemo(() => unlock(save, state), [save, state]);
}
