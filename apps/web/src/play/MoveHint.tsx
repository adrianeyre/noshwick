import { useEffect, useState } from 'react';
import { text } from '../text.ts';

/** Seconds for which the player can find out by themselves. */
const PATIENCE = 4;

/** Shows how to move, but only to a player who hasn't for a few seconds. It goes with the first drag. */
export function MoveHint() {
  const [isShown, setShown] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setShown(true), PATIENCE * 1000);
    return () => clearTimeout(timer);
  }, []);
  const [isTouch] = useState(() => window.matchMedia('(pointer: coarse)').matches);
  return (
    <div className="move-hint" aria-live="polite">
      {isShown && (
        <>
          <svg viewBox="0 0 120 48" aria-hidden="true">
            <path className="way" d="M22 14H98M30 6l-8 8 8 8M90 6l8 8-8 8" />
            {/* A hand that points at the screen. */}
            <path
              className="hand"
              d="M56 12a4 4 0 0 1 8 0v13l1-1a3.6 3.6 0 0 1 6 1.5 3.6 3.6 0 0 1 5.5 2 3.5 3.5 0 0 1 5.5 3V36c0 6-4 10-10 10h-6c-4 0-6-1.5-8.5-5L49 31.5c-1.5-2.5 1.5-5.5 4.5-3.5l2.5 2z"
            />
          </svg>
          <p>{isTouch ? text.play.touchHint : text.play.hint}</p>
        </>
      )}
    </div>
  );
}
