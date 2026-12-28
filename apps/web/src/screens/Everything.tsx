import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import type { Detail } from '@noshwick/models';
import { updates } from '../offline/updates.ts';
import { protection } from '../progress/protect.ts';
import { quality } from '../quality/quality.ts';
import { text } from '../text.ts';
import { downloads, type FilesDownload, getEverything } from '../worlds/download.ts';
import { findLost, kept, type Lost } from '../worlds/kept.ts';
import { storage } from '../worlds/storage.ts';
import { listEverything } from '../worlds/worlds.ts';

const words = text.everything;

interface Found {
  readonly canKeep: boolean;
  readonly done: number;
  readonly total: number;
  readonly lost: Lost | null;
}

async function look(download: FilesDownload, level: Detail): Promise<Found> {
  const [canKeep, sizes, present] = await Promise.all([storage.canKeep(), download.measure(), storage.listKept()]);
  return { canKeep, ...sizes, lost: findLost(kept.read(), level, listEverything(level), present) };
}

/** What there is to say before, between and after downloads. While one runs, its progress is shown instead. */
function describe({ canKeep, done, total, lost }: Found, status: ReturnType<FilesDownload['getStatus']>, level: Detail): string {
  if (!canKeep) return words.blocked;
  if (done === total) return words.ready(level, total);
  if (status.phase === 'failed') return status.reason === 'full' ? words.full(total - done) : words[status.reason];
  if (lost?.type === 'everything') return words.lost.everything(total - done);
  return `${lost ? `${words.lost.levels(lost.count)} ` : ''}${words.size(level, total, done)}`;
}

/** Lets the player download the whole game, to play without a connection. */
export function Everything() {
  const level = useSyncExternalStore(quality.subscribe, quality.getLevel);
  const download = useMemo(() => getEverything(level), [level]);
  const status = useSyncExternalStore(download.subscribe, download.getStatus);
  const [found, setFound] = useState<{ readonly download: FilesDownload; readonly facts: Found } | null>(null);
  const [wasStopped, setWasStopped] = useState(false);
  const { phase } = status;
  const isRunning = phase === 'checking' || phase === 'downloading';

  // The player may have changed the quality since they asked for everything.
  useEffect(() => downloads.stopEverything(download), [download]);
  useEffect(() => {
    if (isRunning) return undefined;
    let isOpen = true;
    void look(download, level).then((facts) => {
      if (isOpen) setFound({ download, facts });
    });
    return () => {
      isOpen = false;
    };
  }, [download, level, isRunning]);

  const facts = found?.download === download ? found.facts : null;
  const isOutdated = status.phase === 'failed' && status.reason === 'outdated';
  const start = () => {
    // Without this, a browser that needs space may take it all away again.
    void protection.ask();
    setFound(null);
    downloads.startEverything(download);
  };
  const stop = () => {
    setWasStopped(true);
    downloads.stopEverything();
  };
  return (
    <section className="card downloads" aria-labelledby="everything">
      <h2 id="everything">{words.title}</h2>
      <p>{words.about}</p>
      {/* It is always there, because screen readers announce only what changes in it. */}
      <div role="status">{isRunning ? phase === 'checking' && <p>{words.checking}</p> : <p>{facts ? describe(facts, status, level) : words.checking}</p>}</div>
      {status.phase === 'downloading' && (
        <>
          <progress aria-label={words.progress} max={status.total} value={status.done} />
          <p>{text.download.progress(status.done, status.total)}</p>
        </>
      )}
      <div className="buttons">
        {isRunning && (
          <button type="button" onClick={stop}>
            {words.stop}
          </button>
        )}
        {!isRunning && isOutdated && (
          <button type="button" onClick={() => void updates.renew()}>
            {text.download.reload}
          </button>
        )}
        {!isRunning && !isOutdated && facts?.canKeep && facts.done < facts.total && (
          <button type="button" onClick={start}>
            {wasStopped || phase === 'failed' ? words.resume : words.start}
          </button>
        )}
      </div>
    </section>
  );
}
