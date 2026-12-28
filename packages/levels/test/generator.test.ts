import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { LevelFile } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readLevel, readModelShapes } from '../src/files.ts';
import { COURSES, LARGEST, LONGEST, MOST_OBJECTS, planCourse, type Measure } from '../src/generator/curve.ts';
import { CAMPAIGN, extrasOf, patternOf, type Source } from '../src/generator/generate.ts';
import type { Extra } from '../src/generator/plan.ts';
import { RECIPES } from '../src/generator/recipes.ts';
import { formatRecord, hashOf, stateOf, type Origins } from '../src/generator/record.ts';
import { areTooAlike, compareLevels } from '../src/generator/similar.ts';
import { sortByMap } from '../src/map.ts';

const WORLDS = fileURLToPath(new URL('../worlds/', import.meta.url));
const DESIGNED = [1, 2, 5, 8, 10];
const COURSE_NUMBERS = Array.from({ length: COURSES }, (_, index) => index + 1);
const slugOf = (world: string) => world.replaceAll(' ', '-');
const shapes = readModelShapes();
const sources = new Map(
  RECIPES.map((recipe): [string, Source] => [
    recipe.world,
    { recipe, shapes, designed: new Map(DESIGNED.map((number) => [number, readLevel(`${WORLDS}${slugOf(recipe.world)}/${number}.json`).file])) },
  ]),
);
const measure = ({ designed }: Source) => new Map([...designed].map(([number, { layout, timeLimit }]): [number, Measure] => [number, { width: layout.width, depth: layout.depth, timeLimit }]));
const origins = JSON.parse(readFileSync(fileURLToPath(new URL('../generated.json', import.meta.url)), 'utf8')) as Origins;

const areaOf = ({ width, depth }: Measure) => width * depth;

test('every World has at least five patterns, each with a name and a way of playing of its own', () => {
  expect(RECIPES.map(({ world }) => world)).toEqual(sortByMap(readdirSync(WORLDS).filter((name) => !name.startsWith('.')).map((world) => `${world}/1.json`)).map((path) => path.split('/')[0]!.replaceAll('-', ' ')));
  for (const { patterns } of RECIPES) {
    expect(patterns.length).toBeGreaterThanOrEqual(5);
    expect(new Set(patterns.map(({ name }) => name)).size).toBe(patterns.length);
    expect(new Set(patterns.map(({ about }) => about)).size).toBe(patterns.length);
  }
});

describe.each([...sources])('the curve of the %s', (_, source) => {
  const steps = COURSE_NUMBERS.map((course) => planCourse(course, measure(source)));

  test('keeps the designed Levels as they are, and never goes past the largest', () => {
    for (const [course, designed] of measure(source)) expect(steps[course - 1]).toMatchObject(designed);
    for (const { width, depth, timeLimit, objects } of steps) {
      expect(width).toBeLessThanOrEqual(LARGEST.width);
      expect(depth).toBeLessThanOrEqual(LARGEST.depth);
      expect(timeLimit).toBeGreaterThanOrEqual(90);
      expect(timeLimit).toBeLessThanOrEqual(LONGEST);
      expect(objects).toBeLessThan(MOST_OBJECTS);
    }
    expect(steps.at(-1)).toMatchObject({ ...LARGEST, timeLimit: LONGEST });
  });

  test('climbs through each block of ten, which starts smaller than the last Finale and larger than the block before', () => {
    for (let block = 0; block < COURSES / 10; block += 1) {
      const own = steps.slice(block * 10, block * 10 + 10);
      for (const [index, step] of own.entries()) {
        if (index === 0) continue;
        expect(areaOf(step)).toBeGreaterThanOrEqual(areaOf(own[index - 1]!));
        expect(step.timeLimit).toBeGreaterThanOrEqual(own[index - 1]!.timeLimit);
      }
      if (block === 0) continue;
      expect(areaOf(own[0]!)).toBeLessThan(areaOf(steps[block * 10 - 1]!));
      expect(areaOf(own[0]!)).toBeGreaterThan(areaOf(steps[block * 10 - 10]!));
      const before = steps.slice(block * 10 - 10, block * 10);
      for (const [index, step] of own.entries()) expect(areaOf(step), `Course ${step.course}`).toBeGreaterThanOrEqual(areaOf(before[index]!));
      const total = (courses: typeof own) => courses.reduce((sum, step) => sum + areaOf(step), 0);
      expect(total(own)).toBeGreaterThan(total(before));
    }
  });

  test('only Finales need the sixth Tier', () => {
    for (const { course, isFinale, tiers } of steps) {
      expect(isFinale).toBe(course % 10 === 0);
      expect(tiers === 6).toBe(isFinale);
    }
  });
});

test('there is no Course 0 or 101', () => {
  const [source] = sources.values();
  expect(() => planCourse(0, measure(source!))).toThrow(RangeError);
  expect(() => planCourse(101, measure(source!))).toThrow(RangeError);
});

/** What a designed Level has. */
const extrasIn = ({ obstacles, specialRules }: LevelFile): Extra[] => [
  ...new Set([
    ...obstacles.flatMap(({ type }): Extra[] => (type === 'heavy' ? [] : [type])),
    ...specialRules.map(({ type }): Extra => type),
  ]),
];

describe('what is added to a World', () => {
  test.each([...sources])('comes one thing at a time in the %s, and is combined only later', (_, source) => {
    for (const seed of [216, 1, 2, 3]) {
      // What a World is about is in every Level from the first, so it is neither new nor combined.
      const own = new Set(extrasIn(source.designed.get(1)!));
      const known = new Set<Extra>();
      for (const course of COURSE_NUMBERS) {
        const designed = source.designed.get(course);
        const extras = (designed ? extrasIn(designed) : [...extrasOf(source.recipe, course, seed)]).filter((extra) => !own.has(extra));
        // A gate stands in a wall, so there is no gate without one.
        const fresh = extras.filter((extra) => !known.has(extra) && !(extra === 'wall' && extras.includes('gate')));
        expect(fresh.length, `${course} adds ${fresh.join(' and ')}`).toBeLessThanOrEqual(1);
        const combined = extras.filter((extra) => extra !== 'wall' || !extras.includes('gate'));
        if (fresh.length > 0) expect(combined, `${course} begins with ${fresh[0]}`).toEqual(fresh);
        for (const extra of extras) known.add(extra);
      }
    }
  });

  test('nothing is added in the first two Courses of a block, and Endless plays the second', () => {
    for (const { recipe } of sources.values()) for (const course of [1, 2, 11, 12, 91, 92]) expect(extrasOf(recipe, course, 216).size).toBe(0);
  });
});

describe('how alike two Levels are', () => {
  const city = sources.get('city')!.designed;
  const [first, second] = [city.get(5)!, city.get(8)!];

  test('a Level is a copy of itself, also when it is mirrored', () => {
    const mirrored: LevelFile = { ...first, layout: { ...first.layout, placements: first.layout.placements.map((placement) => ({ ...placement, x: -placement.x })) } };

    expect(compareLevels(first, first).both).toBeCloseTo(1);
    expect(compareLevels(first, mirrored).both).toBeGreaterThan(0.9);
    expect(areTooAlike(compareLevels(first, mirrored))).toBe(true);
    // The same floor with other things on it is still too much alike.
    const renamed: LevelFile = { ...first, objects: Object.fromEntries(Object.entries(first.objects).map(([kind, spec]) => [`${kind} 2`, spec])), layout: { ...first.layout, placements: first.layout.placements.map((placement) => ({ ...placement, kind: `${placement.kind} 2` })) } };
    expect(compareLevels(first, renamed)).toMatchObject({ kinds: 0 });
    expect(areTooAlike(compareLevels(first, renamed))).toBe(true);
  });

  test('it is the same whichever comes first', () => {
    expect(compareLevels(first, second).both).toBeCloseTo(compareLevels(second, first).both);
  });

});

describe('the record of what was generated', () => {
  test('tells what the generator may replace', () => {
    const origin = { pattern: 'ring road', seed: 1, hash: hashOf('{}\n') };

    expect(stateOf(null, undefined)).toBe('missing');
    expect(stateOf('{}\n', origin)).toBe('generated');
    expect(stateOf('{}\r\n', origin)).toBe('generated');
    expect(stateOf('{ }\n', origin)).toBe('edited');
    expect(stateOf('{}\n', undefined)).toBe('designed');
  });

  test('is sorted by World and number, with a line for each Level', () => {
    const origin = { pattern: 'a, b', seed: 1, hash: 'c' };
    const text = formatRecord({ 'farmyard/3': origin, 'city/11': origin, 'city/3': origin });

    expect(JSON.parse(text)).toEqual({ 'city/3': origin, 'city/11': origin, 'farmyard/3': origin });
    expect(text.split('\n').slice(1, 4).map((line) => line.split('"')[1])).toEqual(['city/3', 'city/11', 'farmyard/3']);
  });

  test('is of Levels as large as the curve now asks', () => {
    for (const source of sources.values()) {
      for (const course of COURSE_NUMBERS) {
        const { width, depth, timeLimit } = planCourse(course, measure(source));
        // Only the numbers, because checking a thousand whole Levels takes long, and another test does that.
        const { layout, timeLimit: seconds } = JSON.parse(readFileSync(`${WORLDS}${slugOf(source.recipe.world)}/${course}.json`, 'utf8')) as LevelFile;
        expect([layout.width, layout.depth, seconds], `${source.recipe.world} ${course}`).toEqual([width, depth, timeLimit]);
      }
    }
  });

  test('has every Level that was not designed by hand, and no other', () => {
    for (const { recipe } of sources.values()) for (const course of COURSE_NUMBERS.filter((each) => !DESIGNED.includes(each))) expect(origins).toHaveProperty([`${slugOf(recipe.world)}/${course}`]);
    for (const [level, { pattern }] of Object.entries(origins)) {
      const [world, number] = level.split('/');
      expect(existsSync(`${WORLDS}${level}.json`), level).toBe(true);
      expect(DESIGNED).not.toContain(Number(number));
      expect(RECIPES.find((recipe) => slugOf(recipe.world) === world)!.patterns.map(({ name }) => name)).toContain(pattern);
    }
  });

  test('gives nearly every Level after the first ten the pattern whose turn it is, and never one that was just played', () => {
    for (const { recipe } of sources.values()) {
      const patterns = COURSE_NUMBERS.slice(10).map((course) => origins[`${slugOf(recipe.world)}/${course}`]!.pattern);
      // A person may choose another for a Level that seems like an earlier one whatever its seed.
      expect(patterns.filter((pattern, index) => pattern !== patternOf(recipe, index + 11, CAMPAIGN).name).length, recipe.world).toBeLessThanOrEqual(2);
      for (const [index, pattern] of patterns.entries()) expect(patterns.slice(index + 1, index + 3), `${recipe.world} ${index + 11}`).not.toContain(pattern);
    }
  });
});
