import type { EMPTY } from './save.ts';

/** The Worlds, in the order of the Map. */
export const WORLDS = ['city', 'farmyard', 'school', 'supermarket', 'kitchen', 'bedroom', 'garden', 'building-site', 'airport', 'harbour', 'sushi-bar', 'arctic', 'coral-reef', 'beach', 'ancient-egypt', 'stone-age-camp', 'robot-factory', 'haunted-house'] as const;
/** The Courses that the game has. */
export const COURSES = Array.from({ length: 100 }, (_, index) => index + 1);

/** Clears of the first Worlds of a Course, or of all of them. */
export function clearCourse(course: number, count: number = WORLDS.length, stars = 2): typeof EMPTY.levels {
  return Object.fromEntries(WORLDS.slice(0, count).map((world) => [`${world}/${course}`, { stars, score: 100 }]));
}

/** Clears of every Course up to one, and of the first Worlds of the one after it. */
export function clearCourses(last: number, more = 0): typeof EMPTY.levels {
  const all = Object.assign({}, ...Array.from({ length: last }, (_, index) => clearCourse(index + 1, WORLDS.length, 1 + (index % 3)))) as typeof EMPTY.levels;
  return { ...all, ...(more > 0 ? clearCourse(last + 1, more) : {}) };
}
