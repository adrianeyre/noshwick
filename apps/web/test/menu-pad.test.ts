import { expect, test } from 'vitest';
import { findNext } from '../src/menu-pad.ts';

const box = (left: number, top: number, width = 50, height = 50) => ({ left, top, right: left + width, bottom: top + height });
/** Two rows of three, with a wide button beneath them. */
const BOXES = [box(0, 0), box(60, 0), box(120, 0), box(0, 100), box(60, 100), box(120, 100), box(0, 200, 170)];

test.each([
  ['right', 0, 1],
  ['right', 2, -1],
  ['left', 5, 4],
  ['down', 1, 4],
  ['down', 5, 6],
  ['up', 6, 4],
  ['up', 0, -1],
] as const)('going %s from %i leads to %i', (way, from, to) => {
  expect(findNext(BOXES[from]!, BOXES, way)).toBe(to);
});
