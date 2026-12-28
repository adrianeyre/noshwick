import type { RegionId } from '@noshwick/levels/map';

// The music of each Region. It is written here as notes and made into sound in the browser, so there is no recording to
// download or license. All of it was composed for this game.

interface Score {
  /** Eighth notes in a bar, and in a second. */
  readonly beats: number;
  readonly tempo: number;
  /** Notes that are sharp in its key. */
  readonly sharps: string;
  /** The tune, a bar at a time. A letter is a note, "'" raises it by an octave, "#" by a semitone, "-" holds it and "." rests. */
  readonly tune: readonly string[];
  /** The chord of each bar. */
  readonly chords: readonly string[];
  readonly lead: { readonly instrument: Lead; readonly loudness: number };
  /** Beats on which the bass plays the chord's root (0) or fifth (1). */
  readonly bass: readonly (readonly [beat: number, note: 0 | 1, held: number, loudness: number])[];
  /** What plays the chords, on which beats, and whether its notes come together or one after another. */
  readonly backing: { readonly instrument: Lead | 'chord'; readonly beats: readonly number[]; readonly held: number; readonly loudness: number; readonly isBroken?: boolean };
  /** How loud the shaker and the drum are on each beat. */
  readonly shaker: readonly number[];
  readonly drum: readonly number[];
  /** Beats on which more bass notes and claps join in when time is nearly up. */
  readonly hurry: { readonly bass: readonly number[]; readonly claps: readonly number[] };
}

/** The first eight bars of a tune, played twice with another ending. */
const twice = (bars: readonly string[], ending: string): readonly string[] => [...bars, ...bars.slice(0, -1), ending];

const SCORES: Readonly<Record<RegionId, Score>> = {
  // A jig for a village fête, played by a squeezebox, a bass and a shaker.
  everyday: {
    beats: 6,
    tempo: 5.2,
    sharps: 'F',
    tune: [
      // Twice through the first part, with another ending.
      'G . B d . B', 'g - d B . d', 'c - e g - e', 'd - - A . .', 'G . B d . B', 'e - c g - e', 'd c A F A c', 'B - - G . .',
      'G . B d . B', 'g - d B . d', 'c - e g - e', 'd - - A . d', 'g . d B . d', 'e - c g - e', 'd - f a f d', 'g - - g . .',
      // Then the second part.
      'e - - g - e', 'd - - B . .', 'c - d e - c', 'd - - - . A', 'B - e g - b', 'a - g e - c', 'd e d c B A', 'G - - B . d',
      'e - g b - g', 'd - g b - g', 'c - e a - e', 'd - - f . a', 'b - g e - g', 'a - e c - e', "d f a c' b a", 'g - - g . .',
    ],
    chords: [
      'G', 'G', 'C', 'D', 'G', 'C', 'D', 'G', 'G', 'G', 'C', 'D', 'G', 'C', 'D', 'G',
      'Em', 'G', 'C', 'D', 'Em', 'Am', 'D', 'G', 'Em', 'G', 'Am', 'D', 'Em', 'Am', 'D', 'G',
    ],
    lead: { instrument: 'reed', loudness: 0.5 },
    bass: [[0, 0, 0.22, 0.85], [3, 1, 0.18, 0.7]],
    backing: { instrument: 'chord', beats: [2, 5], held: 0.09, loudness: 0.17 },
    shaker: [0.16, 0.08, 0.08, 0.16, 0.08, 0.08],
    drum: [],
    hurry: { bass: [1, 2, 4, 5], claps: [3] },
  },
  // A polka from a fairground organ, with little bells and an oom-pah bass.
  'fun-and-food': {
    beats: 8,
    tempo: 6,
    sharps: '',
    tune: [
      ...twice(["e g c' g e g c' -", "d' b g b d' - b .", "c' a f a c' - a .", 'b g d g b - . .', "e g c' g e g c' -", "c' a e a c' - e' .", "d' c' b a g a b d'", "c' - g - e - . ."], "c' - e' - c' - . ."),
      "a - c' b a - e -", 'g - b a g - e -', 'f - a g f - c -', 'g - d g b - . .', "a - c' b a - e' -", "c' - a f a - c' -", "b d' b g f d f g", "c' - e' - c' - . .",
    ],
    chords: [
      'C', 'G', 'F', 'G', 'C', 'Am', 'G', 'C', 'C', 'G', 'F', 'G', 'C', 'Am', 'G', 'C',
      'Am', 'Em', 'F', 'G', 'Am', 'F', 'G', 'C',
    ],
    lead: { instrument: 'organ', loudness: 0.42 },
    bass: [[0, 0, 0.16, 0.85], [4, 1, 0.16, 0.75]],
    backing: { instrument: 'bells', beats: [2, 6], held: 0.1, loudness: 0.13 },
    shaker: [0, 0.05, 0.13, 0.05, 0, 0.05, 0.13, 0.05],
    drum: [0.5, 0, 0, 0, 0.4, 0, 0, 0],
    hurry: { bass: [2, 3, 6, 7], claps: [2, 6] },
  },
  // A calm walk, with a wooden flute over a marimba. It has only the five notes of an open scale in most bars.
  nature: {
    beats: 8,
    tempo: 4.4,
    sharps: 'FC',
    tune: [
      'a - - f d - e f', 'g - - b a - - .', 'f - a - b - a f', 'e - - - . . e f', 'f - - d B - d f', "g - b - d' - b g", 'a - - e c - e a', 'd - - - f - e .',
      'a - - f d - e f', 'b - - a f - - .', "g - b - d' - b g", "e - a - c' - - .", "d' - - b g - a b", 'a - f - d - - .', 'e - g - b - g e', 'a - - - e - a -',
      'b - - g d - g b', "a - d' - a - f -", 'e - g f e - c e', 'd - - - d - - .',
    ],
    chords: ['D', 'G', 'D', 'A', 'Bm', 'G', 'A', 'D', 'D', 'Bm', 'G', 'A', 'G', 'D', 'Em', 'A', 'G', 'D', 'A', 'D'],
    lead: { instrument: 'flute', loudness: 0.6 },
    bass: [[0, 0, 0.5, 0.75], [4, 1, 0.4, 0.55]],
    backing: { instrument: 'marimba', beats: [0, 1, 2, 3, 4, 5, 6, 7], held: 0, loudness: 0.24, isBroken: true },
    shaker: [0.03, 0.06, 0.03, 0.09, 0.03, 0.06, 0.03, 0.09],
    drum: [],
    hurry: { bass: [2, 3, 6, 7], claps: [4] },
  },
  // A round dance in an old scale, for a recorder, a lute and a hand drum. It belongs to no one people or time.
  history: {
    beats: 6,
    tempo: 4.9,
    sharps: '',
    tune: [
      'd - e f e d', 'e - c c - e', 'f - g a g f', 'e - - a - .', 'd - e f e d', 'g - e c - e', 'a g e c e a', 'd - - d . .',
      "f - a a c' b", 'g - g e - g', 'f - e d - f', 'e - - e . .', "f - a a c' b", 'g - a g e c', 'e f e c B A', 'd - - d . .',
      "a - d' a - f", "g - c' g - e", 'f e d a g f', 'e - a e - .', "d' - a f - a", "c' - g e - g", 'a g e c e c', 'd - - d . .',
    ],
    chords: ['Dm', 'C', 'Dm', 'Am', 'Dm', 'C', 'Am', 'Dm', 'F', 'C', 'Dm', 'Am', 'F', 'C', 'Am', 'Dm', 'Dm', 'C', 'Dm', 'Am', 'Dm', 'C', 'Am', 'Dm'],
    lead: { instrument: 'recorder', loudness: 0.52 },
    bass: [[0, 0, 0.3, 0.6], [3, 1, 0.24, 0.45]],
    backing: { instrument: 'lute', beats: [0, 2, 3, 4, 5], held: 0, loudness: 0.3, isBroken: true },
    shaker: [0, 0, 0.05, 0, 0.05, 0.05],
    drum: [0.75, 0, 0.3, 0.5, 0, 0.3],
    hurry: { bass: [2, 5], claps: [3] },
  },
  // Something curious on tiptoe, for a music box and a warm, humming synthesiser.
  'sci-fi-and-fantasy': {
    beats: 8,
    tempo: 5.2,
    sharps: '',
    tune: [
      "a . e . c' . e .", "a . f . c' . a .", "d' . a f a - . .", 'b . g# e g# - . .', "a . e . c' . e .", "c' . a . f . a c'", 'b - g# - e - g# b', 'a - - - e . . .',
      "e' - c' g e - g -", "d' - b g d - g -", "c' - a e c - e -", 'b - g e B - e -', 'a - f c A - c f', 'g - e - c - e g', "f - a - d' - c' a", 'b - - g# e - . .',
      "a . e . c' . e .", "a . f . c' . a .", 'b a g# e e . g# b', 'a - - - a . . .',
    ],
    chords: ['Am', 'F', 'Dm', 'E', 'Am', 'F', 'E', 'Am', 'C', 'G', 'Am', 'Em', 'F', 'C', 'Dm', 'E', 'Am', 'F', 'E', 'Am'],
    lead: { instrument: 'bells', loudness: 0.6 },
    bass: [[0, 0, 0.2, 0.8], [3, 0, 0.1, 0.45], [4, 1, 0.2, 0.65]],
    backing: { instrument: 'hum', beats: [0], held: 1.2, loudness: 0.14 },
    shaker: [0, 0, 0.1, 0, 0, 0, 0.1, 0.05],
    drum: [0.4, 0, 0, 0, 0.3, 0, 0, 0],
    hurry: { bass: [2, 5, 6, 7], claps: [2, 6] },
  },
};

/** Semitones of each letter above the C below the middle of the tunes. Small letters are an octave higher. */
const LETTERS: Readonly<Record<string, number>> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function semitonesOf(sign: string, sharps: string): number {
  const letter = sign[0]!.toUpperCase();
  const raised = sign.split("'").length - 1 + (sign[0] === letter ? 0 : 1);
  return LETTERS[letter]! + 12 * raised + (sign.includes('#') || sharps.includes(letter) ? 1 : 0);
}

/** A bass note between the G and the F# that a small speaker can still play. */
function lower(note: number): number {
  return note >= 7 ? note - 24 : note - 12;
}

/** A chord's root and fifth for the bass, and its notes within one octave. */
function readChord(name: string): { readonly bass: readonly [number, number]; readonly notes: readonly number[] } {
  const root = LETTERS[name[0]!]!;
  const all = [root, root + (name.endsWith('m') ? 3 : 4), root + 7].map((note) => note % 12);
  return { bass: [lower(all[0]!), lower(all[2]!)], notes: all.toSorted((a, b) => a - b) };
}

const MIDDLE_C = 261.626;
const hertz = (semitones: number) => MIDDLE_C * 2 ** (semitones / 12);

/** How long the music of a Region lasts until it starts again. */
export function musicSeconds(region: RegionId): number {
  const { tune, beats, tempo } = SCORES[region];
  return (tune.length * beats) / tempo;
}

type Lead = 'reed' | 'organ' | 'flute' | 'recorder' | 'bells' | 'marimba' | 'lute' | 'hum';
type Instrument = Lead | 'chord' | 'bass' | 'pluck' | 'shaker' | 'clap' | 'drum';

/** A note: when it starts and how long it is held, in seconds, how high, and how loud beside the others. */
interface Note {
  readonly instrument: Instrument;
  readonly start: number;
  readonly held: number;
  readonly frequency: number;
  readonly loudness: number;
}

/** Turns a bar of the tune into notes and how many beats each is held. */
function readBar(bar: string, sharps: string): { beat: number; held: number; semitones: number }[] {
  const notes: { beat: number; held: number; semitones: number }[] = [];
  bar.split(' ').forEach((sign, beat) => {
    if (sign === '-') notes.at(-1)!.held += 1;
    else if (sign !== '.') notes.push({ beat, held: 1, semitones: semitonesOf(sign, sharps) });
  });
  return notes;
}

/** The music that always plays. */
function writeTune({ tune, chords, beats, tempo, sharps, lead, bass: line, backing, shaker, drum }: Score): Note[] {
  return tune.flatMap((bar, index) => {
    const at = (beat: number) => (index * beats + beat) / tempo;
    const { bass, notes } = readChord(chords[index]!);
    const strike = (instrument: 'shaker' | 'drum', loud: readonly number[]) =>
      loud.flatMap((loudness, beat): Note[] => (loudness === 0 ? [] : [{ instrument, start: at(beat), held: 0, frequency: 0, loudness }]));
    // One after another, they go up through the chord and down again.
    const rising = [notes[0]!, notes[1]!, notes[2]!, notes[0]! + 12, notes[2]!, notes[1]!];
    return [
      ...readBar(bar, sharps).map(({ beat, held, semitones }): Note => ({ instrument: lead.instrument, start: at(beat), held: (held - 0.25) / tempo, frequency: hertz(semitones), loudness: lead.loudness * (beat === 0 ? 1.24 : 1) })),
      ...line.map(([beat, note, held, loudness]): Note => ({ instrument: 'bass', start: at(beat), held, frequency: hertz(bass[note]), loudness })),
      ...backing.beats.flatMap((beat, place) => (backing.isBroken ? [rising[place % rising.length]!] : notes).map((semitones): Note => ({ instrument: backing.instrument, start: at(beat), held: backing.held, frequency: hertz(semitones), loudness: backing.loudness }))),
      ...strike('shaker', shaker),
      ...strike('drum', drum),
    ];
  });
}

/** What joins in when time is nearly up: quick plucked notes, a busier bass and clapping. */
function writeHurry({ chords, beats, tempo, hurry }: Score): Note[] {
  return chords.flatMap((chord, index) => {
    const at = (beat: number) => (index * beats + beat) / tempo;
    const { bass, notes } = readChord(chord);
    const run = [notes[0]!, notes[1]!, notes[2]!, notes[0]! + 12, notes[2]!, notes[1]!];
    return [
      ...Array.from({ length: beats * 2 }, (_, half): Note => ({ instrument: 'pluck', start: at(half / 2), held: 0, frequency: hertz(run[half % run.length]! + 12), loudness: half % (beats === 6 ? 6 : 4) === 0 ? 0.42 : 0.26 })),
      ...hurry.bass.map((beat): Note => ({ instrument: 'bass', start: at(beat), held: 0.05, frequency: hertz(bass[beat < beats / 2 ? 0 : 1]), loudness: 0.42 })),
      ...[...hurry.claps, ...(index % 4 === 3 ? [beats - 1] : [])].map((beat): Note => ({ instrument: 'clap', start: at(beat), held: 0, frequency: 0, loudness: 0.42 })),
    ];
  });
}

/** Overtones, as how many times the note's frequency and how loud each is, and seconds in which it starts and dies away. */
const VOICES: Readonly<Record<Exclude<Instrument, 'shaker' | 'clap' | 'drum'>, { readonly tones: readonly (readonly [times: number, loudness: number])[]; readonly starts: number; readonly dies: number; readonly holds: boolean }>> = {
  // Two reeds that are a little out of tune with each other, which is what makes a squeezebox shimmer.
  reed: { tones: [[1, 0.6], [1.004, 0.5], [2, 0.26], [3, 0.15], [4, 0.05]], starts: 0.018, dies: 0.05, holds: true },
  chord: { tones: [[1, 0.7], [1.005, 0.4], [2, 0.2]], starts: 0.01, dies: 0.04, holds: true },
  bass: { tones: [[1, 1], [2, 0.25], [3, 0.08]], starts: 0.008, dies: 0.09, holds: true },
  pluck: { tones: [[1, 1], [2, 0.3], [4, 0.12]], starts: 0.003, dies: 0.07, holds: false },
  // Open and stopped pipes that speak together.
  organ: { tones: [[1, 0.6], [2, 0.42], [3, 0.12], [4, 0.2], [2.006, 0.16]], starts: 0.012, dies: 0.035, holds: true },
  flute: { tones: [[1, 1], [2, 0.16], [3, 0.05], [1.003, 0.25]], starts: 0.05, dies: 0.09, holds: true },
  recorder: { tones: [[1, 0.9], [2, 0.08], [3, 0.2], [5, 0.05]], starts: 0.03, dies: 0.05, holds: true },
  // Their overtones are no whole multiples, as in anything that is struck.
  bells: { tones: [[1, 0.8], [2.76, 0.22], [5.4, 0.08], [2, 0.12]], starts: 0.002, dies: 0.24, holds: false },
  marimba: { tones: [[1, 1], [3.93, 0.18], [9.2, 0.04]], starts: 0.003, dies: 0.11, holds: false },
  lute: { tones: [[1, 0.8], [2, 0.45], [3, 0.25], [4, 0.14], [5, 0.08]], starts: 0.002, dies: 0.15, holds: false },
  hum: { tones: [[1, 0.6], [1.007, 0.5], [0.5, 0.3], [2, 0.12]], starts: 0.18, dies: 0.2, holds: true },
};
/** After this many times as long, whatever dies away can no longer be heard. */
const SILENT_AFTER = 6;

/** Noise that is the same every time. */
function createNoise(): () => number {
  let seed = 7;
  return () => {
    seed = (seed * 48_271) % 2_147_483_647;
    return (seed / 2_147_483_647) * 2 - 1;
  };
}

/** Adds a note to the samples. Whatever still sounds at the end goes on at the start, so the music has no seam. */
function play({ instrument, start, held, frequency, loudness }: Note, into: Float32Array, rate: number, noise: () => number): void {
  const from = Math.round(start * rate);
  const add = (index: number, level: number) => {
    into[(from + index) % into.length]! += loudness * level;
  };
  if (instrument === 'shaker' || instrument === 'clap') {
    const dies = instrument === 'shaker' ? 0.022 : 0.045;
    let last = 0;
    for (let index = 0; index < dies * SILENT_AFTER * rate; index += 1) {
      const next = noise();
      // What is left once the low part is taken away sounds like sand.
      const level = instrument === 'shaker' ? next - last : (next + last) * 0.6;
      last = next;
      add(index, level * Math.min(1, index / (0.002 * rate)) * Math.exp(-index / (dies * rate)));
    }
    return;
  }
  if (instrument === 'drum') {
    // The skin gives as it is struck, so it falls in pitch.
    let turns = 0;
    for (let index = 0; index < 0.09 * SILENT_AFTER * rate; index += 1) {
      const time = index / rate;
      turns += (72 + 70 * Math.exp(-time / 0.03)) / rate;
      add(index, Math.sin(2 * Math.PI * turns) * Math.min(1, time / 0.003) * Math.exp(-time / 0.09));
    }
    return;
  }
  const { tones, starts, dies, holds } = VOICES[instrument];
  const length = Math.ceil(((holds ? held : 0) + dies * SILENT_AFTER) * rate);
  for (let index = 0; index < length; index += 1) {
    const time = index / rate;
    let level = 0;
    for (const [times, share] of tones) level += share * Math.sin(2 * Math.PI * frequency * times * time);
    add(index, level * Math.min(1, time / starts) * Math.exp(-Math.max(0, time - (holds ? held : 0)) / dies));
  }
}

export interface Music {
  readonly rate: number;
  readonly tune: Float32Array<ArrayBuffer>;
  readonly hurry: Float32Array<ArrayBuffer>;
}

/** What a worker is asked to make. */
export interface MusicOrder {
  readonly rate: number;
  readonly region: RegionId;
}

/** Makes both layers, which are equally long and start together. At full volume the two never go beyond 1 between them. */
export function makeMusic(rate: number, region: RegionId = 'everyday'): Music {
  const score = SCORES[region];
  const length = Math.round(musicSeconds(region) * rate);
  const noise = createNoise();
  const render = (notes: readonly Note[]) => {
    const samples = new Float32Array(length);
    for (const note of notes) play(note, samples, rate, noise);
    return samples;
  };
  const [tune, hurry] = [render(writeTune(score)), render(writeHurry(score))];
  let loudest = 0;
  tune.forEach((level, index) => (loudest = Math.max(loudest, Math.abs(level) + Math.abs(hurry[index]!))));
  return { rate, tune: tune.map((level) => level / loudest), hurry: hurry.map((level) => level / loudest) };
}
