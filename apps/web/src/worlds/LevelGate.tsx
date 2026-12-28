import { type ReactNode, useEffect, useState, useSyncExternalStore } from 'react';
import { Heading, useTitle } from '../Heading.tsx';
import type { LevelEntry } from '../levels.ts';
import { updates } from '../offline/updates.ts';
import { quality } from '../quality/quality.ts';
import { DownloadStage } from '../stage/DownloadStage.tsx';
import { text } from '../text.ts';
import { unlocked } from '../unlocked.ts';
import { downloads } from './download.ts';
import { openDownload, rememberLevel } from './next.ts';
import { worldOf } from './worlds.ts';

interface Props {
  readonly level: LevelEntry;
  /** Whether the player is going through the Levels, so that the Map shows them at this one and those after it are needed next. */
  readonly remember: boolean;
  readonly children: ReactNode;
}

/** Says that a download has stopped, and offers what may help. */
function Stopped({ about, action, onAct }: { about: string; action: string; onAct: () => void }) {
  useTitle(text.download.stopped);
  return (
    <main className="message">
      <div role="alert">
        <h1>{text.download.stopped}</h1>
        <p>{about}</p>
      </div>
      <div className="buttons">
        <button type="button" onClick={onAct}>
          {action}
        </button>
        <a className="button quiet" href="#">
          {text.levels.back}
        </a>
      </div>
    </main>
  );
}

/**
 * Shows a Level once every file that it draws is on the device, and until then how the download is going. Only the first
 * Level of all opens sooner, drawn with its simplest models, and better ones take their place once they are there (ADR-0017).
 */
export function LevelGate({ level, remember, children }: Props) {
  const world = worldOf(level);
  // The quality may change while the Level is open, and what that needs then arrives during play.
  const [download] = useState(() => downloads.get(level, quality.getLevel()));
  const status = useSyncExternalStore(download.subscribe, download.getStatus);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (remember) rememberLevel(level.id);
    openDownload(download, unlocked.read(), unlocked.getState().isOn);
  }, [level, remember, download]);

  const early = status.phase === 'downloading' ? status.early : undefined;
  // Without the network, a Level that lacks only its better models is still worth playing.
  const isEnough = status.phase === 'failed' && status.opens;
  if ((status.phase === 'ready' || early?.isReady || isEnough) && !opened) setOpened(true);
  if (opened) return children;

  const name = text.levels.group(world);
  if (status.phase === 'failed') {
    if (status.reason === 'outdated') return <Stopped about={text.download.outdated(name)} action={text.download.reload} onAct={() => void updates.renew()} />;
    return <Stopped about={text.download.failed(name)} action={text.download.retry} onAct={() => openDownload(download, unlocked.read(), unlocked.getState().isOn)} />;
  }
  if (status.phase !== 'downloading' || early?.isReady) return <p className="message">{text.loading}</p>;
  const { done, total } = early ?? status;
  return (
    <main className="message">
      <DownloadStage world={world} part={total > 0 ? done / total : 0} />
      <Heading title={text.download.title(name)} />
      <progress aria-label={text.download.title(name)} max={total} value={done} />
      <p>{text.download.progress(done, total)}</p>
      <a className="button quiet" href="#">
        {text.levels.back}
      </a>
    </main>
  );
}
