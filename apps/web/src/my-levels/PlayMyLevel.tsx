import { checkPlayerLevel } from '@noshwick/levels/player-check';
import { useMemo, useState } from 'react';
import { Heading } from '../Heading.tsx';
import { MY_LEVELS, myLevelAddress } from '../screens/address.ts';
import { text } from '../text.ts';
import { LevelGate } from '../worlds/LevelGate.tsx';
import { nameOf } from './entry.ts';
import { Missing } from './Missing.tsx';
import { recordTo, toEntry } from './play.ts';
import { Playing } from './Playing.tsx';
import { getMyLevels } from './store.ts';

const words = text.myLevels;
const leave = { label: words.back, act: () => void (window.location.hash = MY_LEVELS) };

/** Plays a Level that the player has made. */
export function PlayMyLevel({ id }: { id: string }) {
  // As it was when it was opened, whatever another tab does to it.
  const [entry] = useState(() => getMyLevels().find(id));
  const checked = useMemo(() => entry && checkPlayerLevel(entry.level), [entry]);
  const level = useMemo(() => entry && toEntry(id, entry.level), [id, entry]);
  const recorder = useMemo(() => entry && recordTo(getMyLevels(), entry), [entry]);
  if (!entry || !level || !recorder) return <Missing />;
  if (!checked?.file) {
    return (
      <main className="message">
        <Heading title={words.cantPlay} />
        <p>{words.cantPlayAbout}</p>
        <a className="button" href={`#${myLevelAddress(id, true)}`}>
          {words.act(words.edit, nameOf(entry))}
        </a>
        <a className="button quiet" data-back href={`#${MY_LEVELS}`}>
          {words.back}
        </a>
      </main>
    );
  }
  return (
    <LevelGate level={level} remember={false}>
      <Playing file={checked.file} heading={nameOf(entry)} recorder={recorder} leave={leave} />
    </LevelGate>
  );
}
