import { type PlayerLevel, readTitle } from '@noshwick/levels/player';
import { checkPlayerLevel } from '@noshwick/levels/player-check';
import { useMemo, useState } from 'react';
import { Heading } from '../Heading.tsx';
import { WORLD_PICTURES } from '../identity/pictures.ts';
import { useEntryNeedsConnection } from '../offline/useConnection.ts';
import { MY_LEVELS } from '../screens/address.ts';
import { text } from '../text.ts';
import { LevelGate } from '../worlds/LevelGate.tsx';
import { linkTo, unpackLevel } from './link.ts';
import { toEntry } from './play.ts';
import { Playing } from './Playing.tsx';
import { RefusedLevel } from './received.ts';
import { getMyLevels, MOST_LEVELS } from './store.ts';
import { useMyLevels } from './useMyLevels.ts';
import './my-levels.css';

const words = text.shared;

/** Reads what is in the link and puts it through every check, before anything of it is shown. */
function open(code: string) {
  try {
    const level = unpackLevel(code);
    const { file } = checkPlayerLevel(level);
    return file ? { level, file } : { refusal: 'broken' as const };
  } catch (error) {
    if (!(error instanceof RefusedLevel)) throw error;
    console.error(error);
    return { refusal: error.refusal };
  }
}

function Fact({ name, value }: { name: string; value: string }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function Preview({ level, onPlay }: { level: PlayerLevel; onPlay: () => void }) {
  const { levels } = useMyLevels();
  const needsConnection = useEntryNeedsConnection();
  const entry = toEntry('shared', level);
  const isKept = levels.some((each) => linkTo(each.level) === linkTo(level));
  const isFull = levels.length >= MOST_LEVELS;
  const { facts } = words;
  return (
    <main className="message shared">
      <Heading title={words.heading(readTitle(level.title))} />
      <img src={WORLD_PICTURES[entry.group]} alt="" width="720" height="251" />
      <dl>
        <Fact name={facts.world} value={text.levels.group(entry.group)} />
        <Fact name={facts.floor} value={text.maker.sizes[level.size]} />
        <Fact name={facts.time} value={words.seconds(level.timeLimit)} />
        <Fact name={facts.objects} value={String(level.objects.length)} />
        <Fact name={facts.targets} value={level.targets.map((kind) => text.object(kind)).join(', ')} />
      </dl>
      <p>{words.about}</p>
      <p>{words.nothing}</p>
      {needsConnection(entry) && <p>{text.myLevels.needsConnection}</p>}
      <p role="status">{isKept ? words.kept : ''}</p>
      {!isKept && isFull && <p>{words.full(MOST_LEVELS)}</p>}
      <div className="buttons">
        <button type="button" onClick={onPlay}>
          {words.play}
        </button>
        {isKept ? (
          <a className="button quiet" href={`#${MY_LEVELS}`}>
            {text.myLevels.open}
          </a>
        ) : (
          <button type="button" className="quiet" disabled={isFull} onClick={() => getMyLevels().create(level)}>
            {words.keep}
          </button>
        )}
        <a className="button quiet" href="#" data-back>
          {isKept ? text.levels.back : words.leave}
        </a>
      </div>
    </main>
  );
}

/** What somebody sees who opens a link or a file: what is in it, and nothing starts or is kept until they say so. */
export function SharedLevelScreen({ code }: { code: string }) {
  const opened = useMemo(() => open(code), [code]);
  const entry = useMemo(() => opened.level && toEntry('shared', opened.level), [opened]);
  const [isPlaying, setPlaying] = useState(false);
  const leave = useMemo(() => ({ label: words.back, act: () => setPlaying(false) }), []);
  if (!opened.level || !entry) {
    const { title, about } = words.refused[opened.refusal ?? 'broken'];
    return (
      <main className="message">
        <Heading title={title} />
        <p>{about}</p>
        <div className="buttons">
          {opened.refusal === 'newer' && (
            <button type="button" onClick={() => window.location.reload()}>
              {text.download.reload}
            </button>
          )}
          <a className="button quiet" href="#" data-back>
            {text.levels.back}
          </a>
        </div>
      </main>
    );
  }
  if (!isPlaying) return <Preview level={opened.level} onPlay={() => setPlaying(true)} />;
  return (
    <LevelGate level={entry} remember={false}>
      <Playing file={opened.file} heading={readTitle(opened.level.title)} leave={leave} />
    </LevelGate>
  );
}
