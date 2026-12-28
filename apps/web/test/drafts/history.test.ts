import { expect, test } from 'vitest';
import { createDraft } from '../../src/drafts/draft.ts';
import { type Action, changeHistory, type History, startHistory } from '../../src/drafts/history.ts';

const setTime = (timeLimit: number, step?: string): Action => ({
  type: 'edit',
  edit: ({ draft }) => ({ draft: { ...draft, timeLimit } }),
  ...(step !== undefined && { step }),
});
const after = (...actions: Action[]): History => actions.reduce(changeHistory, startHistory(createDraft(), 'test'));
const time = ({ present }: History) => present.draft.timeLimit;

test('changes are undone and redone one at a time', () => {
  const edits = [setTime(10), setTime(20)];

  expect(time(after(...edits, { type: 'undo' }))).toBe(10);
  expect(time(after(...edits, { type: 'undo' }, { type: 'undo' }))).toBe(90);
  expect(time(after(...edits, { type: 'undo' }, { type: 'undo' }, { type: 'undo' }))).toBe(90);
  expect(time(after(...edits, { type: 'undo' }, { type: 'redo' }, { type: 'redo' }))).toBe(20);
});

test('a new change after undoing takes the place of what was undone', () => {
  const history = after(setTime(10), { type: 'undo' }, setTime(30), { type: 'redo' });

  expect(time(history)).toBe(30);
  expect(history.future).toEqual([]);
});

test('all of one drag is undone together, but the next drag is not', () => {
  const drags = [setTime(10, 'a'), setTime(11, 'a'), setTime(12, 'a'), setTime(20, 'b')];

  expect(time(after(...drags, { type: 'undo' }))).toBe(12);
  expect(time(after(...drags, { type: 'undo' }, { type: 'undo' }))).toBe(90);
});

test('leaving a setting ends its step', () => {
  expect(time(after(setTime(10, 'time'), { type: 'settle' }, setTime(20, 'time'), { type: 'undo' }))).toBe(10);
});

test('undo brings back what was selected, and selecting is not a step of its own', () => {
  const selection = [{ list: 'placements', index: 0 }] as const;
  const history = after({ type: 'select', selection }, { type: 'edit', edit: ({ draft }) => ({ draft: { ...draft, seed: 5 }, selection: [] }) }, { type: 'undo' });

  expect(history.present.selection).toEqual(selection);
  expect(history.past).toEqual([]);
});

test('an edit that changes nothing leaves nothing to undo', () => {
  expect(after({ type: 'edit', edit: () => ({}) }).past).toEqual([]);
});
