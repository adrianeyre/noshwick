import { describe, expect, test } from 'vitest';
import { listLevels } from '../../src/levels.ts';
import { CAMPAIGN, clearsToOpen, COURSES, findNext, findOnward, isCampaign, isEndlessOpen, isFinale, isFinaleCourse, isUnlocked, listCourses, listWorlds, ORDER, readCourses, suggestLevel } from '../../src/progress/campaign.ts';
import { clears } from './saves.ts';

const HUNDRED = Array.from({ length: 100 }, (_, index) => index + 1);
const WORLDS = CAMPAIGN.map(({ id }) => id);
/** Courses 1, 2 and 4 of three Worlds, except that the School has no Level 2. */
const files = ['city/1', 'city/2', 'city/4', 'farmyard/1', 'farmyard/2', 'farmyard/4', 'school/1', 'school/4'];
const courses = listCourses(listWorlds(listLevels(files.map((id) => `../worlds/${id}.json`))));
const read = (ids: readonly string[], everything = false) => readCourses(clears(ids), { courses, everything });
const statuses = (ids: readonly string[]) => read(ids).map(({ status }) => status);
/** The first Levels of a Course that has every World. */
const some = (course: number, count: number) => WORLDS.slice(0, count).map((world) => `${world}/${course}`);

describe('the Worlds of the Map', () => {
  test('are the 18 that are built, in order, with a hundred Levels in each', () => {
    expect(WORLDS).toEqual(['city', 'farmyard', 'school', 'supermarket', 'kitchen', 'bedroom', 'garden', 'building-site', 'airport', 'harbour', 'sushi-bar', 'arctic', 'coral-reef', 'beach', 'ancient-egypt', 'stone-age-camp', 'robot-factory', 'haunted-house']);
    for (const { id, levels } of CAMPAIGN) expect(levels.map((level) => level.id)).toEqual(HUNDRED.map((level) => `${id}/${level}`));
  });

  test('does not have the examples, which are always open', () => {
    expect(isCampaign('city/1')).toBe(true);
    expect(isCampaign('examples/first-steps')).toBe(false);
    expect(isUnlocked('examples/first-steps', clears([]))).toBe(true);
  });
});

describe('the order of play', () => {
  test('is Level 1 of every World, then Level 2 of every World, and so on', () => {
    expect(COURSES.map(({ number }) => number)).toEqual(HUNDRED);
    for (const { number, levels } of COURSES) expect(levels.map(({ id }) => id)).toEqual(some(number, 18));
    expect(ORDER.map(({ id }) => id)).toEqual(HUNDRED.flatMap((number) => some(number, 18)));
  });

  test('passes over a Course and a World without a Level', () => {
    expect(courses.map(({ levels }) => levels.map(({ id }) => id))).toEqual([['city/1', 'farmyard/1', 'school/1'], ['city/2', 'farmyard/2'], ['city/4', 'farmyard/4', 'school/4']]);
  });

  test('has a Finale Course at every multiple of ten', () => {
    expect([1, 9, 10, 11, 20, 95, 100].filter(isFinaleCourse)).toEqual([10, 20, 100]);
    expect(isFinale('city/10')).toBe(true);
    expect(isFinale('city/5')).toBe(false);
    expect(isFinale('examples/first-steps')).toBe(false);
  });
});

const sized = (count: number) => clearsToOpen({ number: 1, levels: COURSES[0]!.levels.slice(0, count) });

describe('what is open', () => {
  test('is all of the first Course for a new player, in any order', () => {
    const [first, second] = readCourses(clears([]));
    expect(first!.levels.every(({ state }) => state === 'open')).toBe(true);
    expect(second!.levels.every(({ state }) => state === 'locked')).toBe(true);
    expect(isUnlocked('harbour/1', clears([]))).toBe(true);
    expect(isUnlocked('city/2', clears([]))).toBe(false);
  });

  test('seven clears open the next Course, whatever their Stars', () => {
    for (const stars of [1, 3] as const) {
      expect(readCourses(clears(some(1, 6), stars))[1]).toMatchObject({ status: 'locked', needs: { course: 1, clears: 1 } });
      expect(readCourses(clears(some(1, 7), stars)).map(({ status }) => status)).toEqual(['open', 'open', ...Array.from({ length: 98 }, () => 'locked')]);
      expect(readCourses(clears(some(1, 7), stars))[0]!.opens).toEqual({ course: 2, clears: 0 });
    }
  });

  test('a Course with more than ten Levels takes seven too, so that a new World never locks one', () => {
    expect([11, 15, 18].map(sized)).toEqual([7, 7, 7]);
  });

  test('a Course with fewer than ten Levels takes 70% of them, rounded up', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(sized)).toEqual([1, 2, 3, 3, 4, 5, 5, 6, 7, 7]);
    expect(statuses(['city/1', 'farmyard/1'])).toEqual(['open', 'locked', 'locked']);
    expect(statuses(['city/1', 'farmyard/1', 'school/1'])).toEqual(['cleared', 'open', 'locked']);
    expect(statuses(['city/1', 'farmyard/1', 'school/1', 'city/2', 'farmyard/2'])).toEqual(['cleared', 'cleared', 'open']);
  });

  test('a cleared Level stays open in a locked Course', () => {
    const [, , last] = read(['farmyard/4']);
    expect(last).toMatchObject({ status: 'locked', clears: 1, stars: 1, needs: { course: 2, clears: 2 } });
    expect(last!.levels.map(({ state }) => state)).toEqual(['locked', 'cleared', 'locked']);
  });

  test('is everything when everything is unlocked', () => {
    expect(read([], true).flatMap(({ levels }) => levels).every(({ state }) => state === 'open')).toBe(true);
  });

  test('is a World in Endless once its first Level is cleared', () => {
    expect(isEndlessOpen('city', clears(['city/1']))).toBe(true);
    expect(isEndlessOpen('farmyard', clears(['city/1', 'farmyard/2']))).toBe(false);
  });
});

const next = (ids: readonly string[], last: string | null = null) => findNext(read(ids), last)?.id;

describe('the Level that the Map suggests', () => {

  test('is the first that is left in the Course that was last played', () => {
    expect(next([])).toBe('city/1');
    expect(next(['city/1'], 'city/1')).toBe('farmyard/1');
    expect(next(['farmyard/1', 'school/1'], 'school/1')).toBe('city/1');
  });

  test('is in a later Course when that one has none left, and then in an earlier one', () => {
    expect(next(['city/1', 'farmyard/1', 'school/1'], 'school/1')).toBe('city/2');
    expect(next(['city/1', 'farmyard/1', 'school/4', 'city/4', 'farmyard/4'], 'city/4')).toBe('school/1');
  });

  test('is as far on as the player has got when nothing says what was last played', () => {
    expect(findNext(readCourses(clears(some(1, 7))), null)?.id).toBe('city/2');
  });

  test('is none once all are cleared', () => {
    expect(next(files, 'city/1')).toBeUndefined();
  });
});

const suggest = (ids: readonly string[], last: string | null, here: readonly string[]) => suggestLevel(read(ids), last, (id) => here.includes(id))?.id;

describe('the Level that the Map suggests without a connection', () => {
  test('is the next as usual if it can be played, or if none can', () => {
    expect(suggest(['city/1'], 'city/1', files)).toBe('farmyard/1');
    expect(suggest(['city/1'], 'city/1', [])).toBe('farmyard/1');
    // This one is on the device but still locked.
    expect(suggest(['city/1'], 'city/1', ['city/2'])).toBe('farmyard/1');
    expect(suggest(files, 'city/1', files)).toBeUndefined();
  });

  test('is the first that can be played, or else the furthest that was cleared', () => {
    expect(suggest(['city/1'], 'city/1', ['city/1', 'school/1'])).toBe('school/1');
    expect(suggest(['city/1', 'farmyard/1'], 'farmyard/1', ['city/1', 'farmyard/1'])).toBe('farmyard/1');
    // Its Course is locked, and it stays open.
    expect(suggest(['city/1', 'city/4'], 'city/1', ['city/1', 'city/4'])).toBe('city/4');
  });
});

const onward = (ids: readonly string[], from: string) => findOnward(read(ids), from)?.id;

describe('the Level to go on to after a clear', () => {

  test('is the next that is left in the Course, and then what was left out of it', () => {
    expect(onward(['city/1'], 'city/1')).toBe('farmyard/1');
    expect(onward(['city/1', 'farmyard/1'], 'city/1')).toBe('school/1');
    expect(onward(['farmyard/1', 'school/1'], 'school/1')).toBe('city/1');
  });

  test('is the first that is left of the next open Course after that', () => {
    expect(onward(['city/1', 'farmyard/1', 'school/1'], 'school/1')).toBe('city/2');
    expect(onward(['city/1', 'farmyard/1', 'school/1', 'city/2'], 'school/1')).toBe('farmyard/2');
    expect(findOnward(readCourses(clears(some(1, 7))), 'garden/1')?.id).toBe('building-site/1');
  });

  test('is none when nothing is left, or for an example', () => {
    expect(onward(files, 'city/4')).toBeUndefined();
    expect(onward([], 'examples/first-steps')).toBeUndefined();
  });
});
