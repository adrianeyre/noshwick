import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { readLastLevel, rememberLevel } from '../../src/worlds/next.ts';

const kept = new Map<string, string>();
beforeEach(() => vi.stubGlobal('localStorage', { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => kept.set(key, value), removeItem: (key: string) => kept.delete(key) }));
afterEach(() => {
  kept.clear();
  vi.unstubAllGlobals();
});

test('the last Level is remembered by the number that it has now', () => {
  expect(readLastLevel()).toBeNull();
  rememberLevel('city/5');
  expect(readLastLevel()).toBe('city/5');
});

test.each([['city/1', 'city/1'], ['farmyard/3', 'farmyard/5'], ['school/4', 'school/8'], ['harbour/5', 'harbour/10'], ['examples/first-steps', 'examples/first-steps']])(
  'one from before the Levels were renumbered is still the same Level: %s is %s',
  (old, now) => {
    kept.set('noshwick.last-level', old);
    expect(readLastLevel()).toBe(now);
  },
);

test('it is never given another number once it has a new one', () => {
  kept.set('noshwick.last-level', 'city/3');
  rememberLevel('school/5');
  expect(readLastLevel()).toBe('school/5');
  expect([...kept.keys()]).toEqual(['noshwick.last-played']);
});
