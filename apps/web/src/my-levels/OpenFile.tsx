import { useRef, useState } from 'react';
import { SHARED } from '../screens/address.ts';
import { text } from '../text.ts';
import { openLevelFile } from './file.ts';
import { packLevel } from './link.ts';
import { type Refusal, RefusedLevel } from './received.ts';

/** Lets the player choose a file with a Level in it, and shows the same preview as a link does. */
export function OpenFile() {
  const input = useRef<HTMLInputElement>(null);
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const read = async (file: File | undefined) => {
    if (!file) return;
    setRefusal(null);
    try {
      window.location.hash = SHARED + packLevel(await openLevelFile(file));
    } catch (error) {
      console.error(error);
      setRefusal(error instanceof RefusedLevel ? error.refusal : 'damaged');
    }
  };
  const refused = refusal && text.shared.refused[refusal];
  return (
    <>
      <button type="button" className="quiet" onClick={() => input.current?.click()}>
        {text.myLevels.openFile}
      </button>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        hidden
        aria-label={text.myLevels.openFile}
        onChange={({ target }) => {
          void read(target.files?.[0]);
          // Choosing the same file again then counts as a change too.
          target.value = '';
        }}
      />
      <p role="status" className={refused ? 'warning' : 'visually-hidden'}>
        {refused ? `${refused.title}. ${refused.about}` : ''}
      </p>
    </>
  );
}
