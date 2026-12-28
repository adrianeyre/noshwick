import { CHALLENGES } from '@noshwick/levels/daily';
import { expect, test } from 'vitest';
import { LEVELS } from '../src/levels.ts';
import { CAMPAIGN } from '../src/progress/campaign.ts';
import { endlessAddress, findDaily, findVisit } from '../src/visit.ts';

test('every World can be opened in Endless, and no example can', () => {
  for (const { id, levels } of CAMPAIGN) {
    if (levels.length > 0) expect(findVisit(endlessAddress(id))).toMatchObject({ level: { group: id }, mode: { type: 'endless' } });
  }
  expect(findVisit('endless/examples')).toBeUndefined();
});

test('a Level opens as itself, and a screen is no visit', () => {
  for (const level of LEVELS) expect(findVisit(level.id)).toEqual({ level, mode: { type: 'level' } });
  for (const screen of ['', 'endless', 'shop']) expect(findVisit(screen)).toBeUndefined();
  expect(findVisit('endless/moon')).toBeUndefined();
});

test('the Daily Challenge is the one of the date on which it is opened', () => {
  const now = new Date(2026, 11, 24, 23, 59);
  const visit = findVisit('daily', now)!;
  expect(visit).toEqual(findDaily('2026-12-24'));
  expect(visit.mode).toMatchObject({ type: 'daily', date: '2026-12-24' });
  expect(findVisit('daily', new Date(2026, 11, 25))!.level.group).not.toBe(visit.level.group);
});

test('every Daily Challenge is a Level that the app has', () => {
  const ids = new Set(LEVELS.map(({ id }) => id));
  expect(CHALLENGES.filter(({ level }) => !ids.has(level))).toEqual([]);
});
