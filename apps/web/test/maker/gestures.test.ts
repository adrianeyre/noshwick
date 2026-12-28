import { expect, test } from 'vitest';
import { groundAt, type StageView } from '../../src/drafts/view.ts';
import { keepOver, pan, pinch } from '../../src/maker/gestures.ts';

const VIEW: StageView = { x: 2, z: -1, distance: 30, above: true };
const SIZE = { width: 400, height: 600 };

test('one finger takes the ground with it', () => {
  const [from, to] = [{ x: 100, y: 200 }, { x: 180, y: 90 }];
  const before = groundAt(VIEW, SIZE, from);
  const after = groundAt(pan(VIEW, SIZE, from, to), SIZE, to);
  expect([after.x, after.z]).toEqual([expect.closeTo(before.x), expect.closeTo(before.z)]);
});

test('two fingers zoom about what is between them', () => {
  const closer = pinch(VIEW, SIZE, [{ x: 100, y: 200 }, { x: 200, y: 200 }], [{ x: 60, y: 230 }, { x: 260, y: 230 }]);
  expect(closer.distance).toBeCloseTo(15);
  const [before, after] = [groundAt(VIEW, SIZE, { x: 150, y: 200 }), groundAt(closer, SIZE, { x: 160, y: 230 })];
  expect([after.x, after.z]).toEqual([expect.closeTo(before.x), expect.closeTo(before.z)]);
});

test('the view never leaves the floor', () => {
  expect(keepOver({ ...VIEW, x: 99, z: -99, distance: 9999 }, 24)).toMatchObject({ x: 12, z: -12, distance: 144 });
  expect(keepOver(VIEW, 24)).toEqual(VIEW);
});
