import { chooseTitle, createPlayerLevel } from '@noshwick/levels/player';
import { useState } from 'react';
import { Dialog } from '../Dialog.tsx';
import { myLevelAddress } from '../screens/address.ts';
import { text } from '../text.ts';
import { getMyLevels } from './store.ts';

const words = text.myLevels;
const BEGINNINGS = [
  { id: 'starter', name: words.starter, about: words.starterAbout },
  { id: 'empty', name: words.emptyFloor, about: words.emptyFloorAbout },
] as const;
type Beginning = (typeof BEGINNINGS)[number]['id'];

/** Asks how a new Level begins, and opens it in the Level maker. */
export function NewLevel({ worlds, onDone }: { worlds: readonly string[]; onDone: () => void }) {
  const [world, setWorld] = useState(worlds[0]!);
  const [beginning, setBeginning] = useState<Beginning>('starter');

  const start = async () => {
    const { STARTERS } = await import('@noshwick/levels/starters');
    const isEmpty = beginning === 'empty';
    const created = getMyLevels().create(isEmpty ? createPlayerLevel(world, chooseTitle()) : STARTERS[world]!, { isUnfinished: isEmpty });
    if (created) window.location.hash = myLevelAddress(created.id, true);
    onDone();
  };

  return (
    <Dialog title={words.newTitle} onDismiss={onDone}>
      <form
        className="new-level"
        onSubmit={(event) => {
          event.preventDefault();
          void start();
        }}
      >
        <label className="setting">
          {words.world}
          <select value={world} onChange={({ target }) => setWorld(target.value)}>
            {worlds.map((each) => (
              <option key={each} value={each}>
                {text.levels.group(each)}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="choices">
          <legend>{words.begin}</legend>
          {BEGINNINGS.map(({ id, name, about }) => (
            <label key={id} className="choice">
              <input type="radio" name="beginning" checked={beginning === id} onChange={() => setBeginning(id)} />
              <span>
                {name}
                <small>{about}</small>
              </span>
            </label>
          ))}
        </fieldset>
        <div className="buttons">
          <button type="submit">{words.start}</button>
          <button type="button" className="quiet" onClick={onDone}>
            {words.cancel}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
