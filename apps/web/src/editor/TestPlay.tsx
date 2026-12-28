import { useMemo } from 'react';
import { type Test, useTestGame } from '../drafts/useTestGame.ts';
import { Play } from '../play/PlayScreen.tsx';
import { text } from './text.ts';

export function TestPlay({ test, onLeave }: { test: Test; onLeave: () => void }) {
  const game = useTestGame(test);
  const { botSeed } = test;
  const leave = useMemo(() => ({ label: text.play.back, act: onLeave }), [onLeave]);
  return (
    <main className="test-play">
      <h1 className="visually-hidden">{botSeed === undefined ? text.play.testing : text.play.watching(botSeed)}</h1>
      {game ? <Play game={game} leave={leave} /> : <p className="message">{text.loading}</p>}
      <div className="test-bar">
        {botSeed !== undefined && <span>{text.play.watching(botSeed)}</span>}
        <button type="button" onClick={onLeave}>
          {text.play.back}
        </button>
      </div>
    </main>
  );
}
