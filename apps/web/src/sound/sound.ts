import type { RegionId } from '@noshwick/levels/map';
import type { Material } from '@noshwick/simulation';
import type { GameSounds } from '../play/game.ts';
import { settings } from '../settings/settings.ts';
import { comboPitch, Mix, TUNE_VOLUME } from './mix.ts';
import { MusicPlayer, type Playing } from './music.ts';
import { createSamples, type SoundName, VARIATIONS } from './samples.ts';

const MATERIALS: readonly Material[] = ['wood', 'metal', 'stone', 'plastic', 'soft'];
const NAMES: readonly SoundName[] = ['tier', 'clear', 'fail', 'bomb', 'block', 'power-up', 'gate', 'mistake', 'reveal', 'bell', 'heat', 'sizzle', 'burn', 'spray', 'tide', 'wave', 'switch', 'haunt', 'slide', 'load', 'thud', 'honk', 'startle', 'topple'];

/** Plays the game's sounds, once the browser allows it and while the player wants them. */
class Sound implements GameSounds {
  readonly #buffers = new Map<SoundName, AudioBuffer>();
  /** Each material in every way that it can sound. */
  readonly #materials = new Map<Material, readonly AudioBuffer[]>();
  readonly #mix = new Mix();
  readonly #music = new MusicPlayer();
  #lastVariation = 0;
  #context: AudioContext | null = null;
  #output: GainNode | null = null;
  #tune: AudioBufferSourceNode | null = null;
  /** When the bell is no longer ringing, on the clock of the sounds. */
  #bellUntil = 0;
  /** When the last tune ends, on the same clock. */
  #tuneUntil = 0;

  constructor() {
    settings.subscribe(() => {
      if (this.#output) this.#output.gain.value = settings.get().sound ? 1 : 0;
    });
    // Nothing is heard from a page that can't be seen, even where the browser would let it go on.
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', this.#followPage);
  }

  readonly #followPage = (): void => {
    const context = this.#context;
    if (!context || context.state === 'closed') return;
    (document.hidden ? context.suspend() : context.resume()).catch(() => {});
  };

  /** Browsers allow sound only after a tap, click or key, and phones stop it again when they lock. */
  readonly unlock = (): void => {
    if (typeof AudioContext === 'undefined') return;
    if (!this.#context) {
      const context = new AudioContext({ latencyHint: 'interactive' });
      this.#context = context;
      this.#output = context.createGain();
      this.#output.gain.value = settings.get().sound ? 1 : 0;
      this.#output.connect(context.destination);
      const make = (name: SoundName, variation?: number) => {
        const samples = createSamples(name, context.sampleRate, variation);
        const buffer = context.createBuffer(1, samples.length, context.sampleRate);
        buffer.copyToChannel(samples, 0);
        return buffer;
      };
      for (const name of NAMES) this.#buffers.set(name, make(name));
      for (const material of MATERIALS) this.#materials.set(material, Array.from({ length: VARIATIONS }, (_, variation) => make(material, variation)));
      this.#music.open(context);
    }
    // It fails only while the browser still refuses, and the next tap tries again.
    if (this.#context.state !== 'running') this.#context.resume().catch(() => {});
  };

  swallow(material: Material, combo: number): void {
    const context = this.#audible();
    if (!context) return;
    const rate = comboPitch(combo);
    // Never the same twice in a row.
    this.#lastVariation = (this.#lastVariation + 1 + Math.floor(Math.random() * (VARIATIONS - 1))) % VARIATIONS;
    const buffer = this.#materials.get(material)![this.#lastVariation]!;
    const voice = this.#mix.add(context.currentTime, buffer.duration / rate);
    if (voice) this.#play(context, buffer, voice.start, voice.volume, rate);
  }

  reachTier(): void {
    this.#playTune('tier');
  }

  ringBell(): void {
    this.#playTune('bell');
    if (this.#audible()) this.#bellUntil = this.#context!.currentTime + this.#buffers.get('bell')!.duration;
  }

  heatUp(): void {
    this.#playTune('heat');
  }

  /** It can also be seen, and the warning came before it, so it never cuts another sound short. */
  sizzle(): void {
    this.#playQuietly('sizzle');
  }

  /** It can also be seen, and does no harm. */
  spray(): void {
    this.#playQuietly('spray');
  }

  /** It is a warning, though not of any harm, so it waits for nothing but the bell. */
  turnTide(): void {
    this.#playTune('tide');
  }

  /** The same goes for a wave. */
  breakWave(): void {
    this.#playTune('wave');
  }

  switchBelt(): void {
    this.#playQuietly('switch');
  }

  /** It can also be seen, and does no harm. */
  haunt(): void {
    this.#playQuietly('haunt');
  }

  slide(): void {
    this.#playQuietly('slide');
  }

  burn(): void {
    this.#playTune('burn');
  }

  warnOfLoad(): void {
    this.#playTune('load');
  }

  /** It can also be seen, and the warning came before it, so it never cuts another sound short. */
  land(): void {
    const context = this.#audible();
    if (context && context.currentTime >= this.#tuneUntil) this.#playTune('thud');
  }

  clear(): void {
    this.#playTune('clear');
  }

  fail(): void {
    this.#playTune('fail');
  }

  bomb(): void {
    this.#playTune('bomb');
  }

  block(): void {
    this.#playTune('block');
  }

  collectPowerUp(): void {
    this.#playTune('power-up');
  }

  openGate(): void {
    this.#playTune('gate');
  }

  reveal(): void {
    this.#playTune('reveal');
  }

  mistake(): void {
    this.#playTune('mistake');
  }

  /** It can also be seen, and does no harm by itself. */
  honk(): void {
    this.#playQuietly('honk');
  }

  startle(): void {
    this.#playQuietly('startle');
  }

  topple(): void {
    this.#playQuietly('topple');
  }

  /** The music follows play, or stops with null. It has a setting of its own. */
  accompany(playing: Playing | null, region?: RegionId): void {
    this.#music.follow(playing, region);
  }

  /** Nothing is queued without sound, or it would all be heard at once when sound comes back. */
  #audible(): AudioContext | null {
    return this.#context?.state === 'running' && settings.get().sound ? this.#context : null;
  }

  /** Plays a tune unless another one is still going on. */
  #playQuietly(name: SoundName): void {
    const context = this.#audible();
    if (context && context.currentTime >= this.#tuneUntil) this.#playTune(name);
  }

  /** Only the end of a Level is heard over the bell, because that is a warning. Everything else can also be seen. */
  #playTune(name: SoundName): void {
    const context = this.#audible();
    if (!context) return;
    if (name === 'clear' || name === 'fail') this.#bellUntil = 0;
    else if (context.currentTime < this.#bellUntil) return;
    this.#tune?.stop();
    this.#tune = this.#play(context, this.#buffers.get(name)!, context.currentTime, TUNE_VOLUME, 1);
    this.#tuneUntil = context.currentTime + this.#buffers.get(name)!.duration;
  }

  #play(context: AudioContext, buffer: AudioBuffer, start: number, volume: number, rate: number): AudioBufferSourceNode {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const gain = context.createGain();
    gain.gain.value = volume;
    source.connect(gain).connect(this.#output!);
    source.addEventListener('ended', () => gain.disconnect());
    source.start(start);
    return source;
  }
}

export const sound = new Sound();

/** Lets sound start with the first tap, click or key anywhere on the page. */
export function unlockSoundOnInput(): void {
  for (const event of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(event, sound.unlock, { passive: true });
}
