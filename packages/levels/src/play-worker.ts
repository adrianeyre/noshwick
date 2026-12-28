import { parentPort } from 'node:worker_threads';
import { loadPhysics, runBot } from '@noshwick/simulation';
import type { BotJob } from './play.ts';

const physics = await loadPhysics();
parentPort!.on('message', ({ level, seed }: BotJob) => {
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- this goes to the thread that made it, not a window
  parentPort!.postMessage(runBot(physics, level, seed));
});
