import { loadPhysics, proveLevel, type BotRun, type LevelSpec } from '@noshwick/simulation';

/** What the editor sends to have the Bot play a Level. */
export interface BotRequest {
  readonly level: LevelSpec;
  readonly seed: number;
}

/** What comes back: each run as it ends, and then whether the Level passed. */
export type BotReply = { readonly run: BotRun } | { readonly passed: boolean };

// oxlint-disable-next-line unicorn/require-post-message-target-origin -- a worker only talks to the page that made it
const reply = (message: BotReply) => self.postMessage(message);

// Away from the page, because five runs can take many seconds and the editor should stay usable meanwhile.
self.addEventListener('message', async ({ data: { level, seed } }: MessageEvent<BotRequest>) => {
  const physics = await loadPhysics();
  const { passed } = proveLevel(physics, level, seed, (run) => reply({ run }));
  reply({ passed });
});
