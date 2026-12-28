import { describe, expect, test, vi } from 'vitest';
import { readFile, writeFile } from '../../src/progress/file.ts';
import { Protection } from '../../src/progress/protect.ts';
import { PLAYED } from './saves.ts';

const problemOf = (contents: string): unknown => {
  try {
    readFile(contents);
  } catch (error) {
    return (error as { problem?: unknown }).problem;
  }
  return 'none';
};

describe('an exported file', () => {
  test('gives the same progress back, whatever has happened to its spaces', () => {
    expect(readFile(writeFile(PLAYED)).save).toEqual(PLAYED);
    expect(readFile(JSON.stringify(JSON.parse(writeFile(PLAYED)))).save).toEqual(PLAYED);
  });

  test.each([
    ['cut short', writeFile(PLAYED).slice(0, -40)],
    ['empty', ''],
    ['null', 'null'],
    ['from something else', '{"name":"something else"}'],
    ['given more Coins by hand', writeFile(PLAYED).replace('"coins": 45', '"coins": 4500')],
    ['without its checksum', JSON.stringify({ game: 'noshwick', save: PLAYED })],
    ['whole but impossible', writeFile({ ...PLAYED, coins: -5 })],
  ])('is refused when it is %s', (_, contents) => {
    expect(problemOf(contents)).toBe('damaged');
  });

  test('is refused when it is from a newer version', () => {
    expect(problemOf(writeFile({ ...PLAYED, version: 5 as 4 }))).toBe('newer');
  });
});

test('a file from before the Levels were renumbered gives each result to the same Level', () => {
  const { 'city/1': first, 'city/2': second } = PLAYED.levels;
  const old = { ...PLAYED, version: 3 as 4, levels: { 'city/1': first!, 'city/2': second!, 'city/3': first!, 'city/4': second!, 'city/5': first! } };
  expect(readFile(writeFile(old)).save).toEqual({ ...PLAYED, levels: { 'city/1': first, 'city/2': second, 'city/5': first, 'city/8': second, 'city/10': first } });
});

describe('the Levels that a player has made', () => {
  const LEVELS = [{ id: 'aaaaaaaa', name: 'For Sam', level: { size: 'small' } }];

  test('are in the file with their private names, whatever has happened to its spaces', () => {
    expect(readFile(writeFile(PLAYED, LEVELS))).toEqual({ save: PLAYED, myLevels: LEVELS });
    expect(readFile(JSON.stringify(JSON.parse(writeFile(PLAYED, LEVELS)), null, 4)).myLevels).toEqual(LEVELS);
  });

  test('need not be there, as in every older file', () => {
    expect(readFile(writeFile(PLAYED))).toEqual({ save: PLAYED, myLevels: [] });
  });

  test('leave the rest of the file as older versions of the game expect it', () => {
    const { myLevels: _, ...rest } = JSON.parse(writeFile(PLAYED, LEVELS)) as Record<string, unknown>;
    expect(rest).toEqual(JSON.parse(writeFile(PLAYED)));
  });

  test('can not be changed by hand either', () => {
    expect(problemOf(writeFile(PLAYED, LEVELS).replace('small', 'large'))).toBe('damaged');
    expect(problemOf(writeFile(PLAYED, LEVELS).replace(/"list": .*\]/, '"list": 5'))).toBe('damaged');
  });
});

describe('asking the browser to protect the save', () => {
  test('happens once in a visit, and only if it is not protected already', async () => {
    const manager = { persist: vi.fn(async () => true), persisted: vi.fn(async () => false) };
    const protection = new Protection(() => manager);
    expect(manager.persist).not.toHaveBeenCalled();
    await protection.ask();
    await protection.ask();
    expect(manager.persist).toHaveBeenCalledTimes(1);

    const already = { persist: vi.fn(async () => true), persisted: async () => true };
    await new Protection(() => already).ask();
    expect(already.persist).not.toHaveBeenCalled();
  });

  test('does no harm in a browser that cannot, or refuses', async () => {
    await new Protection(() => undefined).ask();
    await new Protection(() => ({ persist: () => Promise.reject(new Error('No')), persisted: async () => false })).ask();
  });
});
