import { useState } from 'react';
import { Dialog } from '../Dialog.tsx';
import { Heading } from '../Heading.tsx';
import { toLocalDate } from '../progress/days.ts';
import { download } from '../progress/file.ts';
import { NEW_SAVE, type SaveProblem } from '../progress/save.ts';
import { getProgress } from '../progress/store.ts';
import { text } from '../text.ts';
import { ImportButton } from './SaveFiles.tsx';

const words = text.saves;

/** Tells the player that their progress can't be read, and lets them decide what to do. Until then it stays as it is. */
export function SaveProblemScreen({ problem, stored }: { problem: SaveProblem; stored: unknown }) {
  const [asking, setAsking] = useState(false);
  const { title, about } = words.problems[problem];
  return (
    <main className="message">
      <Heading title={title} />
      <p role="alert">{about}</p>
      <div className="buttons">
        {/* A later version of the game may only be waiting for this. */}
        <button type="button" onClick={() => window.location.reload()}>
          {text.download.reload}
        </button>
        <button type="button" className="quiet" onClick={() => download(words.copyName(toLocalDate(new Date())), `${JSON.stringify(stored, null, 2)}\n`)}>
          {words.copy}
        </button>
        <ImportButton current={null} />
        <button type="button" className="quiet" onClick={() => setAsking(true)}>
          {words.startAgain}
        </button>
      </div>
      {asking && (
        <Dialog title={words.confirmStart} onDismiss={() => setAsking(false)}>
          <p>{words.setsAside}</p>
          <div className="buttons">
            <button type="button" className="quiet" onClick={() => setAsking(false)}>
              {words.goBack}
            </button>
            <button type="button" onClick={() => void getProgress().replace(NEW_SAVE)}>
              {words.startAgain}
            </button>
          </div>
        </Dialog>
      )}
    </main>
  );
}
