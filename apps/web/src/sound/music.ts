import type { RegionId } from '@noshwick/levels/map';
import { settings } from '../settings/settings.ts';
import { MUSIC_VOLUME } from './mix.ts';
import type { Music, MusicOrder } from './score.ts';

/** Enough for everything in the music, at half the memory of what a phone plays. */
const RATE = 22_050;
/** Seconds before the end of the timer at which the music starts to hurry, and by how much faster it then gets. */
export const HURRIES_FROM = 20;
const FASTER = 0.09;
/** Seconds in which it fades in and out, and in which a change is heard. */
const FADE = 0.35;
const CHANGE = 0.6;

/** What the music needs to know about play. */
export interface Playing {
  readonly phase: 'ready' | 'playing' | 'cleared' | 'failed';
  readonly paused: boolean;
  /** Seconds, or null without a timer. */
  readonly timeLeft: number | null;
}

/** How much the music hurries, from 0 to 1. Without a timer it never does. */
export function hurryOf({ phase, timeLeft }: Playing): number {
  if (phase !== 'playing' || timeLeft === null) return 0;
  return Math.min(1, Math.max(0, (HURRIES_FROM - timeLeft) / (HURRIES_FROM * 0.6)));
}

/** Plays the music of the Region while a Level is played. */
export class MusicPlayer {
  #context: AudioContext | null = null;
  /** Follows the setting. */
  #output: GainNode | null = null;
  #made: Promise<readonly [tune: AudioBuffer, hurry: AudioBuffer]> | null = null;
  #sources: readonly AudioBufferSourceNode[] = [];
  #fade: GainNode | null = null;
  #hurry: GainNode | null = null;
  #playing: Playing | null = null;
  /** Where it is played, and the Region that `#made` is for. Only one is kept, because each takes several megabytes. */
  #region: RegionId = 'everyday';
  #madeFor: RegionId | null = null;
  #isBroken = false;

  constructor() {
    settings.subscribe(() => {
      if (this.#output) this.#output.gain.value = settings.get().music ? MUSIC_VOLUME : 0;
      this.#update();
    });
  }

  /** Told once the browser allows sound. */
  open(context: AudioContext): void {
    if (this.#context) return;
    this.#context = context;
    this.#output = context.createGain();
    this.#output.gain.value = settings.get().music ? MUSIC_VOLUME : 0;
    this.#output.connect(context.destination);
    this.#update();
  }

  /** Follows play from now on, or stops with null. */
  follow(playing: Playing | null, region: RegionId = this.#region): void {
    if (region !== this.#region) this.#stop();
    this.#region = region;
    this.#playing = playing;
    this.#update();
  }

  #update(): void {
    const playing = this.#playing;
    const isWanted = playing !== null && !playing.paused && (playing.phase === 'ready' || playing.phase === 'playing') && settings.get().music;
    if (!isWanted) {
      this.#stop();
      return;
    }
    if (!this.#context) return;
    if (this.#sources.length === 0) {
      void this.#start();
      return;
    }
    const strength = hurryOf(playing);
    const now = this.#context.currentTime;
    this.#hurry!.gain.setTargetAtTime(strength, now, CHANGE);
    for (const source of this.#sources) source.playbackRate.setTargetAtTime(1 + FASTER * strength, now, CHANGE);
  }

  #make(context: AudioContext, region: RegionId): Promise<readonly [AudioBuffer, AudioBuffer]> {
    return new Promise((resolve, reject) => {
      const worker = new Worker(new URL('./music-worker.ts', import.meta.url), { type: 'module' });
      worker.addEventListener('message', ({ data: { rate, tune, hurry } }: MessageEvent<Music>) => {
        worker.terminate();
        const toBuffer = (samples: Float32Array<ArrayBuffer>) => {
          const buffer = context.createBuffer(1, samples.length, rate);
          buffer.copyToChannel(samples, 0);
          return buffer;
        };
        resolve([toBuffer(tune), toBuffer(hurry)]);
      });
      worker.addEventListener('error', () => {
        worker.terminate();
        reject(new Error('The music could not be made'));
      });
      // oxlint-disable-next-line unicorn/require-post-message-target-origin -- a worker only talks to the page that made it
      worker.postMessage({ rate: RATE, region } satisfies MusicOrder);
    });
  }

  async #start(): Promise<void> {
    const context = this.#context!;
    const region = this.#region;
    let buffers;
    try {
      if (this.#madeFor !== region) this.#made = null;
      this.#madeFor = region;
      buffers = await (this.#made ??= this.#make(context, region));
    } catch (error) {
      // The game is complete without music.
      if (!this.#isBroken) console.error(error);
      this.#isBroken = true;
      return;
    }
    const playing = this.#playing;
    // Things may have changed while it was made.
    if (this.#region !== region || this.#sources.length > 0 || !playing || playing.paused || playing.phase === 'cleared' || playing.phase === 'failed' || !settings.get().music) return;
    this.#fade = context.createGain();
    this.#fade.gain.setValueAtTime(0, context.currentTime);
    this.#fade.gain.linearRampToValueAtTime(1, context.currentTime + FADE);
    this.#fade.connect(this.#output!);
    this.#hurry = context.createGain();
    this.#hurry.gain.value = 0;
    this.#hurry.connect(this.#fade);
    const start = context.currentTime + 0.05;
    this.#sources = buffers.map((buffer, index) => {
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(index === 0 ? this.#fade! : this.#hurry!);
      source.start(start);
      return source;
    });
    this.#update();
  }

  #stop(): void {
    if (this.#sources.length === 0) return;
    const { currentTime } = this.#context!;
    const fade = this.#fade!;
    fade.gain.cancelScheduledValues(currentTime);
    fade.gain.setTargetAtTime(0, currentTime, FADE / 4);
    for (const source of this.#sources) source.stop(currentTime + FADE);
    this.#sources[0]!.addEventListener('ended', () => fade.disconnect());
    this.#sources = [];
  }
}
