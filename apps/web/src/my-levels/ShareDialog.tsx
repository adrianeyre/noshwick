import { FIRST_WORDS, type PlayerLevel, readTitle, SECOND_WORDS } from '@noshwick/levels/player';
import { useState } from 'react';
import { Dialog } from '../Dialog.tsx';
import { myLevelAddress } from '../screens/address.ts';
import { text } from '../text.ts';
import { isProven, type MyLevel } from './entry.ts';
import { saveAsFile } from './file.ts';
import { linkTo } from './link.ts';
import { getMyLevels } from './store.ts';

const words = text.share;

/** Chooses the two words of the title, which are all that anybody else sees of what the maker calls it. */
function TitleWords({ entry }: { entry: MyLevel }) {
  const { level } = entry;
  const [first, second] = level.title;
  const list = (label: string, options: readonly string[], value: number, change: (index: number) => PlayerLevel['title']) => (
    <label className="field">
      {label}
      <select value={value} onChange={({ target }) => getMyLevels().save(entry, { ...level, title: change(Number(target.value)) })}>
        {options.map((option, index) => (
          <option key={option} value={index}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <fieldset className="title-words">
      <legend>{words.choose}</legend>
      {list(words.first, FIRST_WORDS, first, (index) => [index, second])}
      {list(words.second, SECOND_WORDS, second, (index) => [first, index])}
    </fieldset>
  );
}

function ShareButtons({ level }: { level: PlayerLevel }) {
  const link = linkTo(level);
  const title = readTitle(level.title);
  // The link as it was, so that nobody takes an old message for one about another title.
  const [state, setState] = useState<{ link: string; is: 'copied' | 'notCopied' } | null>(null);
  const [canShare, setCanShare] = useState(() => typeof navigator.share === 'function');
  const now = state?.link === link ? state.is : null;

  const share = async () => {
    try {
      await navigator.share({ title, text: words.message(title), url: link });
    } catch (error) {
      // Closing the share sheet isn't a failure.
      if (error instanceof DOMException && error.name === 'AbortError') return;
      console.error(error);
      setCanShare(false);
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setState({ link, is: 'copied' });
    } catch (error) {
      console.error(error);
      setState({ link, is: 'notCopied' });
    }
  };
  return (
    <>
      <p role="status">{now ? words[now] : ''}</p>
      {now === 'notCopied' && (
        <label className="field">
          {words.link}
          <input type="text" readOnly value={link} onFocus={({ target }) => target.select()} />
        </label>
      )}
      <div className="buttons">
        <button type="button" onClick={() => void (canShare ? share() : copy())}>
          {canShare ? words.share : words.copy}
        </button>
        <button type="button" className="quiet" onClick={() => saveAsFile(level)}>
          {text.myLevels.saveAsFile}
        </button>
      </div>
    </>
  );
}

/** Shares a Level by link or as a file, once its owner has cleared it as it is. */
export function ShareDialog({ entry, onClose }: { entry: MyLevel; onClose: () => void }) {
  const canShare = isProven(entry);
  return (
    <Dialog title={words.title} onDismiss={onClose}>
      {canShare ? (
        <div className="new-level">
          <TitleWords entry={entry} />
          <p>{words.about}</p>
          <ShareButtons level={entry.level} />
        </div>
      ) : (
        <p>{words.needsClear}</p>
      )}
      <div className="buttons">
        {!canShare && (
          <a className="button" href={`#${myLevelAddress(entry.id)}`}>
            {words.play}
          </a>
        )}
        <button type="button" className="quiet" onClick={onClose}>
          {words.close}
        </button>
      </div>
    </Dialog>
  );
}
