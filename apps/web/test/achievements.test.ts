import { expect, test } from 'vitest';
import { isAchievement, modelOf } from '../src/achievements/models.ts';
import { ALL_MODELS } from '../src/editor/library.ts';
import { models } from '../src/models/catalogue.ts';
import { ACHIEVEMENTS } from '../src/progress/achievements.ts';

test('every achievement has its own model, and no model is left without one', () => {
  expect([...models.keys()].filter(isAchievement).toSorted()).toEqual(ACHIEVEMENTS.map(({ id }) => modelOf(id)).toSorted());
});

test('the Level editor offers no achievement as an object', () => {
  expect([...ALL_MODELS.keys()].filter(isAchievement)).toEqual([]);
  expect(ALL_MODELS.has('trophy')).toBe(true);
});
