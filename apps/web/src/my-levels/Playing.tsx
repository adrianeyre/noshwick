import type { LevelFile } from '@noshwick/simulation';
import { lazy, useMemo } from 'react';
import { type Test, useTestGame } from '../drafts/useTestGame.ts';
import type { GameRecorder } from '../play/game.ts';
import { text } from '../text.ts';
import { loadPlay } from '../worlds/download.ts';

const Play = lazy(async () => ({ default: (await loadPlay()).Play }));
const WornPlay = lazy(async () => {
  const { readWorn } = await loadPlay();
  return { default: (props: Omit<Parameters<typeof Play>[0], 'worn'>) => <Play {...props} worn={readWorn()} /> };
});

interface Props {
  readonly file: LevelFile;
  readonly heading: string;
  /** Told how it goes, for a Level that is in My Levels. */
  readonly recorder?: GameRecorder;
  readonly leave: { readonly label: string; readonly act: () => void };
}

/** A Player Level that is being played. Nothing of it reaches the player's progress. */
export function Playing({ file, heading, recorder, leave }: Props) {
  const game = useTestGame(useMemo((): Test => ({ file, ...(recorder && { recorder }) }), [file, recorder]));
  return <main>{game ? <WornPlay game={game} heading={heading} leave={leave} /> : <p className="message">{text.loading}</p>}</main>;
}
