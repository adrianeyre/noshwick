import { expect, test } from 'vitest';
import { nameTest, shareTests } from '../test-shares.ts';

const tests = Array.from({ length: 50 }, (_, index) => `[firefox] › app.spec.ts:${index}:1 › test ${index}`);

test('a test keeps its name when it moves within its file', () => {
  expect(nameTest('[phone] › app.spec.ts:6:1 › the Map › opens')).toEqual({ project: 'phone', name: 'app.spec.ts › the Map › opens' });
  expect(nameTest('[phone] › e2e/app.spec.ts:9:3 › the Map › opens')).toEqual(nameTest('[phone] › app.spec.ts:6:1 › the Map › opens'));
});

test('every test is in exactly one share, and the shares take about as long', () => {
  const timings = { firefox: Object.fromEntries(tests.map((line, index) => [nameTest(line).name, index])) };
  const shares = shareTests(tests, 6, timings);

  expect(shares.flat().toSorted()).toEqual(tests.toSorted());
  const seconds = shares.map((share) => share.reduce((sum, line) => sum + timings.firefox[nameTest(line).name]!, 0));
  expect(Math.max(...seconds) - Math.min(...seconds)).toBeLessThan(20);
});

test('tests that nobody has timed are shared out too', () => {
  expect(shareTests(tests, 5, {}).map((share) => share.length)).toEqual([10, 10, 10, 10, 10]);
});
