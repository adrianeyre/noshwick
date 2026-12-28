import { makeMusic, type MusicOrder } from './score.ts';

// Away from the page, because it takes a phone a second or two and the first Level should open meanwhile.
self.addEventListener('message', ({ data: { rate, region } }: MessageEvent<MusicOrder>) => {
  const music = makeMusic(rate, region);
  self.postMessage(music, { transfer: [music.tune.buffer, music.hurry.buffer] });
});
