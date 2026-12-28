import { type PlayerLevel, readTitle } from '@noshwick/levels/player';
import type { LevelEntry } from '../levels.ts';
import type { GameRecorder } from '../play/game.ts';
import type { Run } from '../play/run.ts';
import type { MyLevel } from './entry.ts';
import type { MyLevels } from './store.ts';

/** The folder of a World, as addresses, pictures and names use it. */
export const folderOf = (world: string): string => world.replaceAll(' ', '-');

/** A Player Level as something to download and play. */
export function toEntry(id: string, { world, title, objects }: PlayerLevel): LevelEntry {
  return { id: `my-levels/${id}`, group: folderOf(world), name: readTitle(title), pack: '', kinds: { objects: [...new Set(objects.map(({ kind }) => kind))].toSorted(), scenery: [] } };
}

/** Whether a clear shows that anybody could do it: without Power-ups, and against the clock. */
export const isProof = ({ result, powerUps, timeLeft }: Pick<Run, 'result' | 'powerUps' | 'timeLeft'>): boolean => result === 'cleared' && powerUps.length === 0 && timeLeft !== null;

/** Keeps the best results of a Level for that Level only. Nothing of it reaches the player's progress. */
export function recordTo(levels: Pick<MyLevels, 'record' | 'prove'>, { id, level }: Pick<MyLevel, 'id' | 'level'>): GameRecorder {
  return {
    start: () => {},
    record: (run) => {
      if (run.result === 'cleared') levels.record(id, level, { stars: run.stars, score: run.score });
      if (isProof(run)) levels.prove(id, level);
    },
  };
}
