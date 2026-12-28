import { useRef, useState } from 'react';
import { Dialog } from '../Dialog.tsx';
import { WORLD_PICTURES } from '../identity/pictures.ts';
import { useEntryNeedsConnection } from '../offline/useConnection.ts';
import { myLevelAddress } from '../screens/address.ts';
import { Head, Screen } from '../screens/Screen.tsx';
import { useEverything, useSave } from '../screens/useProgress.ts';
import { MakerStage } from '../stage/Tiles.tsx';
import { Stars } from '../Stars.tsx';
import { text } from '../text.ts';
import { bestOf, LONGEST_NAME, type MyLevel, nameOf } from './entry.ts';
import { saveAsFile } from './file.ts';
import { NewLevel } from './NewLevel.tsx';
import { OpenFile } from './OpenFile.tsx';
import { toEntry } from './play.ts';
import { ShareDialog } from './ShareDialog.tsx';
import { getMyLevels, MOST_LEVELS } from './store.ts';
import { useMyLevels } from './useMyLevels.ts';
import { findOpenWorlds } from './worlds.ts';
import './my-levels.css';

const words = text.myLevels;

interface CardProps {
  readonly entry: MyLevel;
  readonly isUnsaved: boolean;
  readonly isFull: boolean;
  readonly needsConnection: boolean;
  readonly onShare: () => void;
  readonly onCopy: () => void;
  readonly onRename: () => void;
  readonly onDelete: () => void;
}

function LevelCard({ entry, isUnsaved, isFull, needsConnection, onShare, onCopy, onRename, onDelete }: CardProps) {
  const { id, level, isUnfinished } = entry;
  const name = nameOf(entry);
  const best = bestOf(entry);
  const { group } = toEntry(id, level);
  const act = (action: string) => ({ 'aria-label': words.act(action, name) });
  return (
    <li className="card my-level">
      <img src={WORLD_PICTURES[group]} alt="" width="720" height="251" loading="lazy" />
      <h2>{name}</h2>
      <p>{text.levels.group(group)}</p>
      {best ? (
        <p className="best">
          <span className="stars" role="img" aria-label={text.results.stars(best.stars)}>
            <Stars stars={best.stars} />
          </span>
          {words.best(best.score)}
        </p>
      ) : (
        <p>{isUnfinished ? words.unfinished : words.unplayed}</p>
      )}
      {needsConnection && <p className="offline">{words.needsConnection}</p>}
      {isUnsaved && <p className="warning">{words.notStored}</p>}
      <div className="acts">
        {!isUnfinished && (
          <a className="button" href={`#${myLevelAddress(id)}`} {...act(words.play)}>
            {words.play}
          </a>
        )}
        <a className={isUnfinished ? 'button' : 'button quiet'} href={`#${myLevelAddress(id, true)}`} {...act(words.edit)}>
          {words.edit}
        </a>
        {!isUnfinished && (
          <button type="button" className="quiet" onClick={onShare} {...act(words.share)}>
            {words.share}
          </button>
        )}
        <button type="button" className="quiet" disabled={isFull} onClick={onCopy} {...act(words.copy)}>
          {words.copy}
        </button>
        <button type="button" className="quiet" onClick={onRename} {...act(words.rename)}>
          {words.rename}
        </button>
        <button type="button" className="quiet" onClick={onDelete} {...act(words.delete)}>
          {words.delete}
        </button>
        {isUnsaved && (
          <button type="button" className="quiet" onClick={() => saveAsFile(entry.level)} aria-label={words.saveNamed(name)}>
            {words.saveAsFile}
          </button>
        )}
      </div>
    </li>
  );
}

function Rename({ entry, onDone }: { entry: MyLevel; onDone: (name: string | null) => void }) {
  const [name, setName] = useState(entry.name);
  return (
    <Dialog title={words.renameTitle} onDismiss={() => onDone(null)}>
      <form
        className="new-level"
        onSubmit={(event) => {
          event.preventDefault();
          onDone(name);
        }}
      >
        <label className="field">
          {words.name}
          <input type="text" value={name} maxLength={LONGEST_NAME} autoComplete="off" aria-describedby="about-name" onChange={({ target }) => setName(target.value)} />
        </label>
        <p id="about-name">{words.nameAbout(nameOf({ ...entry, name: '' }))}</p>
        <div className="buttons">
          <button type="submit">{words.done}</button>
          <button type="button" className="quiet" onClick={() => onDone(null)}>
            {words.cancel}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

type Open = { readonly type: 'new' } | { readonly type: 'share' | 'rename' | 'delete'; readonly entry: MyLevel } | null;

/** Everything that the player has made, and where they start another. */
export function MyLevelsScreen() {
  const { levels, unreadable, unsaved } = useMyLevels();
  const save = useSave();
  const worlds = findOpenWorlds(save, useEverything());
  const needsConnection = useEntryNeedsConnection();
  const [open, setOpen] = useState<Open>(null);
  const [message, setMessage] = useState('');
  const make = useRef<HTMLButtonElement>(null);
  const isFull = levels.length >= MOST_LEVELS;
  const store = getMyLevels();

  return (
    <Screen id="my-levels">
      <Head picture={<MakerStage />}>
        <p>{words.about}</p>
        <p>{words.rules}</p>
        {worlds.length === 0 && <p>{words.locked}</p>}
        <div className="ways-in">
          {worlds.length > 0 && (
            <button ref={make} type="button" className="go" disabled={isFull} onClick={() => setOpen({ type: 'new' })}>
              {words.make}
            </button>
          )}
          <OpenFile />
        </div>
      </Head>
      {isFull && <p role="alert">{words.full(MOST_LEVELS)}</p>}
      {unsaved.size > 0 && (
        <p className="warning" role="alert">
          {words.unsaved}
        </p>
      )}
      {unreadable > 0 && <p className="warning">{words.unreadable(unreadable)}</p>}
      <p role="status" className={message ? undefined : 'visually-hidden'}>
        {message}
      </p>
      {levels.length === 0 ? (
        <section className="card">
          <h2>{words.empty}</h2>
          <p>{words.emptyAbout}</p>
          {worlds.length > 0 && <p>{words.emptyHow}</p>}
        </section>
      ) : (
        <>
          <p>{words.count(levels.length, MOST_LEVELS)}</p>
          <ul className="my-levels">
            {levels.map((entry) => (
              <LevelCard
                key={entry.id}
                entry={entry}
                isUnsaved={unsaved.has(entry.id)}
                isFull={isFull}
                needsConnection={needsConnection(toEntry(entry.id, entry.level))}
                onShare={() => setOpen({ type: 'share', entry })}
                onCopy={() => {
                  if (store.copy(entry.id, words.copyName)) setMessage(words.copied(nameOf(entry)));
                }}
                onRename={() => setOpen({ type: 'rename', entry })}
                onDelete={() => setOpen({ type: 'delete', entry })}
              />
            ))}
          </ul>
        </>
      )}
      {open?.type === 'new' && <NewLevel worlds={worlds} onDone={() => setOpen(null)} />}
      {open?.type === 'share' && <ShareDialog entry={levels.find(({ id }) => id === open.entry.id) ?? open.entry} onClose={() => setOpen(null)} />}
      {open?.type === 'rename' && (
        <Rename
          entry={open.entry}
          onDone={(name) => {
            setOpen(null);
            if (name === null) return;
            store.rename(open.entry.id, name);
            setMessage(words.renamed(nameOf(store.find(open.entry.id) ?? open.entry)));
          }}
        />
      )}
      {open?.type === 'delete' && (
        <Dialog title={words.confirmDelete(nameOf(open.entry))} onDismiss={() => setOpen(null)}>
          <p>{words.deleteAbout}</p>
          <div className="buttons">
            <button type="button" className="quiet" onClick={() => setOpen(null)}>
              {words.keep}
            </button>
            <button
              type="button"
              onClick={() => {
                store.delete(open.entry.id);
                setOpen(null);
                setMessage(words.deleted(nameOf(open.entry)));
                // The button that had the focus has gone with its Level.
                setTimeout(() => make.current?.focus());
              }}
            >
              {words.delete}
            </button>
          </div>
        </Dialog>
      )}
    </Screen>
  );
}
