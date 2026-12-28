import { availableParallelism } from 'node:os';
import { Worker } from 'node:worker_threads';
import type { BotRun, LevelSpec } from '@noshwick/simulation';

/** One run for the Bot to play. */
export interface BotJob {
  readonly level: LevelSpec;
  readonly seed: number;
}

/**
 * Plays every run, sharing them between the machine's processors, and returns the results in the order given. The
 * simulation counts steps and never reads a clock, so the number and speed of the processors only change how long this takes.
 */
export async function playRuns(jobs: readonly BotJob[], processors = availableParallelism()): Promise<BotRun[]> {
  const results: BotRun[] = [];
  let next = 0;

  const work = () =>
    new Promise<void>((resolve, reject) => {
      const worker = new Worker(new URL('play-worker.ts', import.meta.url));
      let current = -1;
      const giveNext = () => {
        current = next;
        next += 1;
        const job = jobs[current];
        // oxlint-disable-next-line unicorn/require-post-message-target-origin -- this goes to a worker, not a window
        if (job) worker.postMessage(job);
        else worker.terminate().then(() => resolve(), reject);
      };
      worker.on('message', (run: BotRun) => {
        results[current] = run;
        giveNext();
      });
      worker.on('error', reject);
      // After a normal end the promise has already settled, or is about to with the same result.
      worker.on('exit', () => (current < jobs.length ? reject(new Error('A Bot worker stopped before it had finished')) : resolve()));
      giveNext();
    });

  await Promise.all(Array.from({ length: Math.min(processors, jobs.length) }, work));
  return results;
}
