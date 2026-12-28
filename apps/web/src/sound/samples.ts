import type { Material } from '@noshwick/simulation';

// Every sound is made here from sums and noise, so there are no sound files to download or license.
// They are listed in docs/sounds.md.

type KnockName = Material | 'bomb' | 'block' | 'gate' | 'thud' | 'topple' | 'switch';
type TuneName = 'tier' | 'clear' | 'fail' | 'power-up' | 'mistake' | 'reveal' | 'load' | 'honk' | 'startle' | 'haunt';
type HissName = 'heat' | 'sizzle' | 'burn' | 'spray' | 'tide' | 'wave' | 'slide';
export type SoundName = KnockName | TuneName | HissName | 'bell';

/** One ringing tone: hertz, seconds in which most of it dies away, and loudness beside the others. */
type Tone = readonly [frequency: number, decay: number, loudness: number];

interface Knock {
  readonly seconds: number;
  readonly tones: readonly Tone[];
  /** A burst of noise as it is struck: seconds, loudness, and how bright it is from 0 to 1. */
  readonly strike: readonly [decay: number, loudness: number, brightness: number];
  /** The gulp beneath it: how far it falls in hertz, and loudness. */
  readonly gulp: readonly [from: number, to: number, loudness: number];
}

const KNOCKS: Readonly<Record<KnockName, Knock>> = {
  wood: {
    seconds: 0.26,
    tones: [[310, 0.05, 1], [790, 0.03, 0.6], [1460, 0.015, 0.35]],
    strike: [0.006, 0.7, 0.5],
    gulp: [300, 120, 0.7],
  },
  metal: {
    seconds: 0.55,
    // Not whole multiples of each other, which is what makes metal clang.
    tones: [[523, 0.16, 0.7], [1387, 0.12, 0.55], [2239, 0.08, 0.4], [3511, 0.05, 0.25]],
    strike: [0.004, 0.5, 0.9],
    gulp: [260, 110, 0.6],
  },
  stone: {
    seconds: 0.3,
    tones: [[140, 0.07, 1], [415, 0.025, 0.4]],
    strike: [0.03, 0.8, 0.25],
    gulp: [200, 80, 0.7],
  },
  plastic: {
    seconds: 0.22,
    tones: [[620, 0.035, 1], [1240, 0.02, 0.3]],
    strike: [0.004, 0.3, 0.6],
    gulp: [420, 190, 0.9],
  },
  soft: {
    seconds: 0.26,
    tones: [[170, 0.06, 0.6]],
    strike: [0.05, 0.6, 0.08],
    gulp: [360, 130, 1],
  },
  // Tins and boxes that clatter down one after another.
  topple: {
    seconds: 0.65,
    tones: [[233, 0.09, 0.6], [871, 0.13, 0.5], [1693, 0.1, 0.35]],
    strike: [0.13, 1.2, 0.5],
    gulp: [330, 90, 0.4],
  },
  bomb: {
    seconds: 0.7,
    tones: [[62, 0.18, 1], [93, 0.12, 0.6]],
    strike: [0.14, 1.4, 0.12],
    gulp: [240, 40, 1],
  },
  // A bright ring, as if the bomb had bounced off a bell.
  block: {
    seconds: 0.7,
    tones: [[880, 0.2, 0.8], [1318.5, 0.16, 0.5], [2637, 0.08, 0.3]],
    strike: [0.003, 0.4, 0.9],
    gulp: [180, 90, 0.4],
  },
  gate: {
    seconds: 0.6,
    tones: [[185, 0.1, 0.8], [1108, 0.05, 0.4]],
    strike: [0.16, 0.9, 0.18],
    gulp: [150, 70, 0.6],
  },
  // A big lever that clunks over, and the motor that answers it.
  switch: {
    seconds: 0.45,
    tones: [[196, 0.06, 0.9], [784, 0.05, 0.5], [1175, 0.03, 0.3]],
    strike: [0.012, 0.8, 0.6],
    gulp: [90, 170, 0.8],
  },
  // Something heavy that hits the ground, with grit thrown up around it.
  thud: {
    seconds: 0.5,
    tones: [[54, 0.13, 1], [127, 0.05, 0.5]],
    strike: [0.06, 1.1, 0.16],
    gulp: [130, 45, 0.9],
  },
};

/** A note: when it starts, hertz, and seconds in which most of it dies away. */
type Note = readonly [start: number, frequency: number, decay: number];

const TUNES: Readonly<Record<TuneName, { readonly seconds: number; readonly notes: readonly Note[] }>> = {
  tier: { seconds: 0.6, notes: [[0, 523.25, 0.1], [0.08, 783.99, 0.16]] },
  clear: {
    seconds: 1.5,
    notes: [[0, 523.25, 0.12], [0.12, 659.25, 0.12], [0.24, 783.99, 0.12], [0.36, 1046.5, 0.4], [0.36, 659.25, 0.4]],
  },
  fail: { seconds: 1.1, notes: [[0, 392, 0.18], [0.2, 329.63, 0.18], [0.4, 261.63, 0.3]] },
  'power-up': { seconds: 0.6, notes: [[0, 659.25, 0.06], [0.06, 880, 0.06], [0.12, 1318.5, 0.18]] },
  // A quick, light rise, like something popping up.
  reveal: { seconds: 0.35, notes: [[0, 493.88, 0.04], [0.045, 739.99, 0.05], [0.09, 987.77, 0.09]] },
  // The bleeps of a machine that warns people off.
  load: { seconds: 0.75, notes: [[0, 932.33, 0.06], [0.2, 932.33, 0.06], [0.4, 932.33, 0.08]] },
  // Two short toots of a small car.
  honk: { seconds: 0.5, notes: [[0, 415.3, 0.09], [0, 523.25, 0.09], [0.17, 415.3, 0.12], [0.17, 523.25, 0.12]] },
  // A squeak that jumps up.
  startle: { seconds: 0.25, notes: [[0, 1174.66, 0.025], [0.05, 1760, 0.045]] },
  // A soft, wavering hoot, friendly rather than frightening.
  haunt: { seconds: 0.95, notes: [[0, 440, 0.16], [0.14, 523.25, 0.16], [0.28, 493.88, 0.2], [0.44, 392, 0.24]] },
  mistake: { seconds: 0.45, notes: [[0, 233.08, 0.08], [0.12, 164.81, 0.12]] },
};

/** Escaping steam, spitting fat, spraying water and a ship's horn: noise that swells and dies away, with crackles and one gliding tone in it. */
interface Hiss {
  readonly seconds: number;
  /** Seconds in which it swells, and then in which most of it dies away. */
  readonly swell: number;
  readonly decay: number;
  /** How bright the noise is, from 0 to 1. */
  readonly brightness: number;
  /** Crackles in a second, and their loudness. */
  readonly crackles: readonly [rate: number, loudness: number];
  /** Hertz at the start and at the end, and loudness. */
  readonly glide: readonly [from: number, to: number, loudness: number];
}

const HISSES: Readonly<Record<HissName, Hiss>> = {
  // A kettle that comes to the boil: it rises, which reads as a warning.
  heat: { seconds: 1.3, swell: 0.95, decay: 0.1, brightness: 0.35, crackles: [9, 0.5], glide: [320, 1180, 0.5] },
  sizzle: { seconds: 1.1, swell: 0.05, decay: 0.38, brightness: 0.85, crackles: [34, 1.1], glide: [900, 700, 0.05] },
  // Water that patters on leaves, softer and duller than anything that burns.
  spray: { seconds: 1.4, swell: 0.18, decay: 0.42, brightness: 0.45, crackles: [70, 0.55], glide: [210, 260, 0.04] },
  // A ship's horn far out at sea, with the rush of water beneath it.
  tide: { seconds: 1.9, swell: 0.3, decay: 0.75, brightness: 0.08, crackles: [0, 0], glide: [139, 131, 1.3] },
  // Surf that swells, breaks and draws back.
  wave: { seconds: 2, swell: 0.75, decay: 0.5, brightness: 0.3, crackles: [55, 0.35], glide: [110, 80, 0.12] },
  // Something smooth that glides over ice.
  slide: { seconds: 0.6, swell: 0.08, decay: 0.2, brightness: 0.6, crackles: [12, 0.2], glide: [620, 980, 0.12] },
  burn: { seconds: 0.75, swell: 0.008, decay: 0.16, brightness: 0.7, crackles: [22, 0.7], glide: [760, 150, 0.9] },
};

/** An electric bell: a hammer that strikes the same gong many times a second, until it stops and the gong rings out. */
const BELL = {
  seconds: 2.2,
  strikes: 14,
  stops: 1.6,
  // Those of a real gong are not whole multiples of each other either.
  tones: [[988, 0.3, 0.8], [2371, 0.16, 0.5], [3953, 0.08, 0.3], [5335, 0.04, 0.14]] as readonly Tone[],
} as const;

/** How many ways each material can sound, so that ten crates in a row don't sound like a machine. */
export const VARIATIONS = 3;
/** For each of them: how much higher its overtones are, how much longer it rings, and how bright and loud the strike is. The lowest tone stays, because the Combo plays a scale on it. */
const VARIED = [[1, 1, 1], [1.045, 0.82, 1.35], [0.962, 1.2, 0.72]] as const;

function vary({ seconds, tones, strike: [decay, loudness, brightness], gulp: [from, to, gulp] }: Knock, variation: number): Knock {
  const [higher, longer, harder] = VARIED[variation]!;
  return {
    seconds,
    tones: tones.map(([frequency, dies, level], index) => [index === 0 ? frequency : frequency * higher, dies * longer, index === 0 ? level : level * harder] as const),
    strike: [decay * longer, loudness * harder, Math.min(1, brightness * harder)],
    gulp: [from * higher, to, gulp],
  };
}

const wave = (frequency: number, time: number) => Math.sin(2 * Math.PI * frequency * time);

function knock({ tones, strike: [strikeDecay, strikeLoudness, brightness], gulp: [from, to, gulpLoudness] }: Knock, rate: number) {
  let noise = 0;
  let gulpTurns = 0;
  return (time: number): number => {
    let level = 0;
    for (const [frequency, decay, loudness] of tones) level += loudness * wave(frequency, time) * Math.exp(-time / decay);
    noise += (Math.random() * 2 - 1 - noise) * brightness;
    level += strikeLoudness * noise * Math.exp(-time / strikeDecay);
    gulpTurns += (to + (from - to) * Math.exp(-time / 0.05)) / rate;
    return level + gulpLoudness * Math.sin(2 * Math.PI * gulpTurns) * Math.min(1, time / 0.02) * Math.exp(-time / 0.07);
  };
}

function tune(notes: readonly Note[]) {
  return (time: number): number => {
    let level = 0;
    for (const [start, frequency, decay] of notes) {
      const since = time - start;
      if (since < 0) continue;
      const bell = wave(frequency, since) + 0.3 * wave(frequency * 2, since) + 0.12 * wave(frequency * 3, since);
      level += bell * Math.min(1, since / 0.005) * Math.exp(-since / decay);
    }
    return level;
  };
}

function ring({ strikes, stops, tones }: typeof BELL) {
  return (time: number): number => {
    let level = 0;
    // Each strike adds to what is still ringing from those before it. Any older ones are too quiet to hear.
    const last = Math.floor(Math.min(time, stops) * strikes);
    for (let strike = Math.max(0, last - 12); strike <= last; strike += 1) {
      const since = time - strike / strikes;
      // Every other strike is a little softer, as the hammer swings back.
      const loudness = strike % 2 === 0 ? 1 : 0.8;
      for (const [frequency, decay, share] of tones) level += loudness * share * wave(frequency, since) * Math.exp(-since / decay);
    }
    return level;
  };
}

function hiss({ seconds, swell, decay, brightness, crackles: [often, spit], glide: [from, to, loudness] }: Hiss, rate: number) {
  let noise = 0;
  let turns = 0;
  let crackle = 0;
  return (time: number): number => {
    const strength = time < swell ? (time / swell) ** 1.5 : Math.exp(-(time - swell) / decay);
    noise += (Math.random() * 2 - 1 - noise) * brightness;
    if (Math.random() < often / rate) crackle = 1;
    crackle *= Math.exp(-1 / (rate * 0.004));
    turns += (from + (to - from) * Math.min(1, time / seconds)) / rate;
    return strength * (0.6 * noise + spit * crackle * (Math.random() * 2 - 1) + loudness * Math.sin(2 * Math.PI * turns));
  };
}

const isHissName = (name: SoundName): name is HissName => name in HISSES;
const isTuneName = (name: SoundName): name is TuneName => name in TUNES;

function findMaker(name: SoundName, rate: number, variation: number): { readonly seconds: number; readonly play: (time: number) => number } {
  if (name === 'bell') return { seconds: BELL.seconds, play: ring(BELL) };
  if (isHissName(name)) return { seconds: HISSES[name].seconds, play: hiss(HISSES[name], rate) };
  if (isTuneName(name)) return { seconds: TUNES[name].seconds, play: tune(TUNES[name].notes) };
  return { seconds: KNOCKS[name].seconds, play: knock(vary(KNOCKS[name], variation), rate) };
}

/** Every sound that there is. */
export const SOUND_NAMES = [...Object.keys(KNOCKS), ...Object.keys(TUNES), ...Object.keys(HISSES), 'bell'] as readonly SoundName[];

/** Makes a sound as samples that never go beyond -1 or 1, and that start and end in silence without a click. `variation` only changes what is struck. */
export function createSamples(name: SoundName, rate: number, variation = 0): Float32Array<ArrayBuffer> {
  const { seconds, play } = findMaker(name, rate, variation);
  const samples = new Float32Array(Math.round(seconds * rate));
  let loudest = 0;
  for (let index = 0; index < samples.length; index += 1) {
    const time = index / rate;
    const fade = Math.min(1, time / 0.001, (seconds - time) / 0.03);
    const level = play(time) * fade;
    samples[index] = level;
    loudest = Math.max(loudest, Math.abs(level));
  }
  return samples.map((level) => level / loudest);
}
