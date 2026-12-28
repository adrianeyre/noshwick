import { loadPhysics, type LevelFile } from '@noshwick/simulation';
import { useEffect, useState } from 'react';
import { Game, type GameRecorder } from '../play/game.ts';
import { settings } from '../settings/settings.ts';
import { sound } from '../sound/sound.ts';
import { Feeler } from '../touch.ts';

/** A Level to play straight from where it is made, by whoever makes it or by the Bot with a seed. */
export interface Test {
  readonly file: LevelFile;
  readonly botSeed?: number;
  /** Told what happens in it. */
  readonly recorder?: GameRecorder;
}

/** The game of a test, once it is ready. It is apart from the player's progress, so nothing that happens in it is kept, unless a recorder does. */
export function useTestGame({ file, botSeed, recorder }: Test): Game | null {
  const [game, setGame] = useState<Game | null>(null);
  useEffect(() => {
    let wanted = true;
    let opened: Game | null = null;
    loadPhysics().then(
      (physics) => {
        if (!wanted) return;
        opened = new Game(physics, file, sound, botSeed === undefined ? { relaxed: settings.get().relaxed, feel: new Feeler().feel, ...(recorder && { recorder }) } : { botSeed });
        setGame(opened);
      },
      (error: unknown) => console.error(error),
    );
    return () => {
      wanted = false;
      opened?.free();
    };
  }, [file, botSeed, recorder]);
  return game;
}
