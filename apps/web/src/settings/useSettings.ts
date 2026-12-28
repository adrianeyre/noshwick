import { useSyncExternalStore } from 'react';
import { settings, type SettingValues } from './settings.ts';

export function useSettings(): SettingValues {
  return useSyncExternalStore(settings.subscribe, settings.get);
}
