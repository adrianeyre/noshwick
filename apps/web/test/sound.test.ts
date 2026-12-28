import { REGIONS, type RegionId } from '@noshwick/levels/map';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { comboPitch, Mix, MOST_VOICES, MUSIC_VOLUME, TUNE_VOLUME, type Voice } from '../src/sound/mix.ts';
import { CAMPAIGN } from '../src/progress/campaign.ts';
import { HURRIES_FROM, hurryOf } from '../src/sound/music.ts';
import { createSamples, type SoundName, VARIATIONS } from '../src/sound/samples.ts';
import { makeMusic, musicSeconds } from '../src/sound/score.ts';
import { readLevels } from './world-levels.ts';

describe('Combo pitch', () => {
  test('rises with every swallow of a Combo, up to two octaves', () => {
    const pitches = Array.from({ length: 11 }, (_, index) => comboPitch(index + 1));

    expect(pitches[0]).toBe(1);
    expect(pitches).toEqual(pitches.toSorted((a, b) => a - b));
    expect(new Set(pitches).size).toBe(11);
    expect(pitches.at(-1)).toBe(4);
    expect(comboPitch(200)).toBe(4);
  });

  test('is the same again for the first swallow of the next Combo', () => {
    expect([1, 2, 3, 1].map(comboPitch)).toEqual([1, comboPitch(2), comboPitch(3), 1]);
  });
});

/** Adds a hundred swallows in the same moment, and lists those that will be heard. */
function addMany(mix: Mix, now: number): Voice[] {
  return Array.from({ length: 100 }, () => mix.add(now, 0.5)).filter((voice) => voice !== null);
}

describe('many swallows at once', () => {
  test('only a few are heard, spread out so that they do not merge', () => {
    const voices = addMany(new Mix(), 10);

    expect(voices.length).toBeGreaterThan(2);
    expect(voices.length).toBeLessThanOrEqual(MOST_VOICES);
    expect(new Set(voices.map(({ start }) => start)).size).toBe(voices.length);
  });

  test('together with a tune and the music, they never add up to more than full volume', () => {
    const mix = new Mix();
    const playing: (Voice & { end: number })[] = [];
    for (let now = 0; now < 5; now += 1 / 60) {
      for (const voice of addMany(mix, now)) playing.push({ ...voice, end: voice.start + 0.5 });
      const heard = playing.filter(({ start, end }) => start <= now && now < end);
      const total = heard.reduce((sum, { volume }) => sum + volume, TUNE_VOLUME + MUSIC_VOLUME);
      expect(total).toBeLessThanOrEqual(1);
    }
    expect(playing.length).toBeGreaterThan(MOST_VOICES);
  });

  test('a voice is used again once its sound has ended', () => {
    const mix = new Mix();
    const [first] = addMany(mix, 0);

    expect(mix.add(5, 0.5)).toEqual({ start: 5, volume: first!.volume });
  });
});

const NAMES: SoundName[] = ['wood', 'metal', 'stone', 'plastic', 'soft', 'tier', 'clear', 'fail', 'bomb', 'block', 'power-up', 'gate', 'mistake', 'bell', 'heat', 'sizzle', 'burn', 'spray', 'tide', 'wave', 'switch', 'haunt', 'slide', 'reveal', 'load', 'thud', 'honk', 'startle', 'topple'];

test.each(NAMES)('the sound of %s is loud enough, never too loud, and starts and ends in silence', (name) => {
  const samples = createSamples(name, 44_100);
  const loudest = samples.reduce((most, level) => Math.max(most, Math.abs(level)), 0);

  expect(samples.every(Number.isFinite)).toBe(true);
  expect(loudest).toBeCloseTo(1);
  expect(Math.abs(samples[0]!)).toBeLessThan(0.01);
  expect(Math.abs(samples.at(-1)!)).toBeLessThan(0.01);
});

afterEach(() => vi.restoreAllMocks());

test('every sound is different', () => {
  // The same noise each time, or two sounds could now and then happen to match.
  let seed = 1;
  vi.spyOn(Math, 'random').mockImplementation(() => (seed = (seed * 48_271) % 2_147_483_647) / 2_147_483_647);
  // Counts how often each crosses zero in a second, which follows its pitch.
  const crossings = NAMES.map((name) => {
    const samples = createSamples(name, 44_100);
    return samples.filter((level, index) => index > 0 && level > 0 !== samples[index - 1]! > 0).length / samples.length;
  });

  expect(new Set(crossings).size).toBe(NAMES.length);
});

describe('materials', () => {
  const used = new Map(readLevels().map(({ world }) => [world, new Set<string>()] as const));
  for (const { world, file } of readLevels()) for (const { material } of Object.values(file.objects)) used.get(world)!.add(material);

  test('every one in the game has a sound of its own, in some variations', () => {
    expect(used.size).toBe(CAMPAIGN.length);
    const materials = [...new Set([...used.values()].flatMap((each) => [...each]))] as SoundName[];
    const sounds = materials.flatMap((material) =>
      Array.from({ length: VARIATIONS }, (_, variation) => {
        // The same noise each time, so that only the sounds themselves can differ.
        let seed = 1;
        vi.spyOn(Math, 'random').mockImplementation(() => (seed = (seed * 48_271) % 2_147_483_647) / 2_147_483_647);
        return createSamples(material, 44_100, variation).slice(0, 8000);
      }),
    );
    expect(materials.length).toBeGreaterThanOrEqual(5);
    sounds.forEach((one, index) => {
      for (const other of sounds.slice(index + 1)) {
        const apart = Math.sqrt(one.reduce((sum, level, at) => sum + (level - other[at]!) ** 2, 0) / one.length);
        expect(apart).toBeGreaterThan(0.01);
      }
    });
  });

  test('a variation is as loud and as long as the others', () => {
    for (let variation = 0; variation < VARIATIONS; variation += 1) {
      const samples = createSamples('wood', 44_100, variation);
      expect(samples).toHaveLength(createSamples('wood', 44_100).length);
      expect(samples.reduce((most, level) => Math.max(most, Math.abs(level)), 0)).toBeCloseTo(1);
    }
  });
});

const hurryAt = (timeLeft: number | null) => hurryOf({ phase: 'playing', paused: false, timeLeft });

describe.each(Object.keys(REGIONS) as RegionId[])('the music of the Region %s', (region) => {
  const { rate, tune, hurry } = makeMusic(22_050, region);

  test('has two layers of the same length that never add up to more than full volume', () => {
    expect(tune.length).toBe(Math.round(musicSeconds(region) * rate));
    expect(hurry.length).toBe(tune.length);
    let loudest = 0;
    tune.forEach((level, index) => (loudest = Math.max(loudest, Math.abs(level) + Math.abs(hurry[index]!))));
    expect(loudest).toBeCloseTo(1);
  });

  test.each([['tune', tune], ['hurry', hurry]] as const)('the %s goes from its end to its start without a gap or a click', (_, samples) => {
    const steps = samples.map((level, index) => Math.abs(level - samples.at(index - 1)!));
    const usual = steps.reduce((most, step) => Math.max(most, step), 0);
    // Across the seam it moves no more than it does elsewhere.
    expect(steps[0]).toBeLessThanOrEqual(usual);
    const loudness = (from: number, to: number) => Math.sqrt(Array.from({ length: to - from }, (__, index) => samples.at(from + index)! ** 2).reduce((sum, level) => sum + level, 0) / (to - from));
    const moment = Math.round(rate * 0.25);
    // The last notes still ring as the first ones start.
    expect(loudness(-Math.round(rate * 0.02), 0)).toBeGreaterThan(0);
    expect(loudness(-moment, 0)).toBeGreaterThan(loudness(0, samples.length) * 0.15);
    expect(loudness(0, moment)).toBeGreaterThan(loudness(0, samples.length) * 0.3);
  });

  test('is never silent for long', () => {
    const window = Math.round(rate * 0.2);
    for (let from = 0; from < tune.length; from += window) expect(tune.slice(from, from + window).some((level) => Math.abs(level) > 0.03), `at ${(from / rate).toFixed(1)} s`).toBe(true);
  });

  test('is its own, and lasts long enough not to tire', () => {
    expect(musicSeconds(region)).toBeGreaterThan(28);
    for (const other of (Object.keys(REGIONS) as RegionId[]).filter((each) => each !== region)) expect(musicSeconds(other)).not.toBeCloseTo(musicSeconds(region), 1);
  });

  test('hurries more and more near the end of the timer, and never without one', () => {
    expect(hurryAt(HURRIES_FROM + 1)).toBe(0);
    expect(hurryAt(15)).toBeGreaterThan(0);
    expect(hurryAt(10)).toBeGreaterThan(hurryAt(15));
    expect(hurryAt(1)).toBe(1);
    expect(hurryAt(null)).toBe(0);
    expect(hurryOf({ phase: 'ready', paused: false, timeLeft: 5 })).toBe(0);
  });
});
