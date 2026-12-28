import type { LevelFile } from '@noshwick/simulation';
import { useEffect, useMemo, useRef } from 'react';
import { type Test, useTestGame } from '../drafts/useTestGame.ts';
import { Play, readWorn } from '../play/PlayScreen.tsx';
import { text } from '../text.ts';

const words = text.maker;

/** Tries the Level as it is now. Nothing that happens in it is kept, except for the seconds left after the latest clear. */
export function MakerPlay({ file, name, onLeave }: { file: LevelFile; name: string; onLeave: (left: number | null) => void }) {
  const game = useTestGame(useMemo((): Test => ({ file }), [file]));
  const left = useRef<number | null>(null);
  useEffect(
    () =>
      game?.subscribe(() => {
        const { phase, timeLeft } = game.getStatus();
        if (phase === 'cleared') left.current = timeLeft;
      }),
    [game],
  );
  const leave = useMemo(() => ({ label: words.backToEditing, act: () => onLeave(left.current) }), [onLeave]);
  return <main>{game ? <Play game={game} heading={words.testing(name)} worn={readWorn()} leave={leave} /> : <p className="message">{text.loading}</p>}</main>;
}
