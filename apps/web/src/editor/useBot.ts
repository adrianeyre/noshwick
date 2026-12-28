import type { BotRun, LevelDraft, LevelFile, LevelSpec } from '@noshwick/simulation';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { BotReply, BotRequest } from './bot-worker.ts';

export interface BotReport {
  /** The Level that the Bot played, to tell whether it has changed since. */
  readonly draft: LevelDraft;
  readonly file: LevelFile;
  /** So far. */
  readonly runs: readonly BotRun[];
  readonly state: 'running' | 'passed' | 'failed' | 'broken';
}

/** Has the Bot play Levels in the background, one at a time. */
export function useBot() {
  const [report, setReport] = useState<BotReport | null>(null);
  const worker = useRef<Worker | null>(null);

  const stop = useCallback(() => {
    worker.current?.terminate();
    worker.current = null;
  }, []);
  useEffect(() => stop, [stop]);

  /** Calls `onEnd` with how it went, unless the run is stopped first. */
  const run = useCallback(
    (draft: LevelDraft, file: LevelFile, level: LevelSpec, onEnd: (state: BotReport['state']) => void = () => {}) => {
      stop();
      setReport({ draft, file, runs: [], state: 'running' });
      const bot = new Worker(new URL('./bot-worker.ts', import.meta.url), { type: 'module' });
      worker.current = bot;
      const end = (state: BotReport['state']) => {
        setReport((current) => current && { ...current, state });
        stop();
        onEnd(state);
      };
      bot.addEventListener('message', ({ data }: MessageEvent<BotReply>) => {
        if ('run' in data) setReport((current) => current && { ...current, runs: [...current.runs, data.run] });
        else end(data.passed ? 'passed' : 'failed');
      });
      bot.addEventListener('error', (event) => {
        console.error(event.message);
        end('broken');
      });
      // oxlint-disable-next-line unicorn/require-post-message-target-origin -- this goes to a worker, not a window
      bot.postMessage({ level, seed: file.seed } satisfies BotRequest);
    },
    [stop],
  );

  const cancel = useCallback(() => {
    stop();
    setReport(null);
  }, [stop]);

  return { report, run, cancel };
}
