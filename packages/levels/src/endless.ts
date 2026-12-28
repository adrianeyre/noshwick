/**
 * The Level that Endless refills in every World. The second is large enough for a Combo and small enough that a Wave
 * takes about half a minute, and none of them has walls or a Special Rule.
 */
const NUMBER = '2';

/** Whether a Level, such as "city/2", is the one that Endless plays in its World. */
export function isEndlessLevel(id: string): boolean {
  const [world, number] = id.split('/');
  return number === NUMBER && world !== 'examples';
}
