import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import type { LevelEntry } from '../levels.ts';
import { storage } from '../worlds/storage.ts';
import { findPlayable, isPlayable } from '../worlds/worlds.ts';
import { connection } from './connection.ts';

/** The addresses of the files that are on the device, but only while there is no connection. */
function useFilesOffline(): ReadonlySet<string> | null {
  const isOffline = useSyncExternalStore(connection.subscribe, connection.isOffline);
  const [present, setPresent] = useState<ReadonlySet<string> | null>(null);
  useEffect(() => {
    if (!isOffline) return undefined;
    let isOpen = true;
    void storage.list().then((files) => {
      if (isOpen) setPresent(files);
    });
    return () => {
      isOpen = false;
    };
  }, [isOffline]);
  return isOffline ? present : null;
}

/** Says which Levels, such as "city/1", can't be opened now, because there is no connection and they are not on the device. */
export function useNeedsConnection(): (level: string) => boolean {
  const present = useFilesOffline();
  const playable = useMemo(() => present && findPlayable(present), [present]);
  return (level) => playable !== null && !playable.has(level);
}

/** Says the same of Levels that the player has made. */
export function useEntryNeedsConnection(): (level: LevelEntry) => boolean {
  const present = useFilesOffline();
  return (level) => present !== null && !isPlayable(level, present);
}
