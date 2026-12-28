import { createPlayerLevel, type PlayerLevel } from '@noshwick/levels/player';
import { checkPlayerLevel, PLAYER_PROBLEMS, type PlayerProblem, toDraft } from '@noshwick/levels/player-check';
import { describe, expect, test } from 'vitest';
import type { Snapshot } from '../../src/drafts/history.ts';
import { describeChange, describeSpot } from '../../src/maker/describe.ts';
import { suggestTime } from '../../src/maker/fair-time.ts';
import { explain } from '../../src/maker/Problems.tsx';

const LEVEL: PlayerLevel = { ...createPlayerLevel('city', [0, 0]), size: 'small', timeLimit: 60, targets: ['traffic cone'], objects: [{ kind: 'traffic cone', x: 5, z: 5, turn: 0 }] };
const cone = (x: number, z: number) => ({ kind: 'traffic cone', x, z, turn: 0 });
const at = (changes: Partial<PlayerLevel>): Snapshot => ({ name: '', draft: toDraft({ ...LEVEL, ...changes }), selection: [] });
const wall = (x: number, z: number, length: number, turn = 0) => ({ x, z, length, turn });

/** Words that only those who build the game would use. */
const JARGON = /undefined|placement|obstacle|mass|draft|index|tier|kind|\bcode\b|invalid|null|[{}[\]_]/i;

describe('the problems of a Level', () => {
  const some = { item: { list: 'placements', index: 0 }, kind: 'traffic cone' } as const;

  test.each(PLAYER_PROBLEMS)('%s is explained in plain words, and says what to do', (code) => {
    const said = explain(toDraft(LEVEL), { code, ...some } satisfies PlayerProblem);
    expect(said).not.toMatch(JARGON);
    // What is wrong, and then what helps.
    expect(said.match(/[.!]/g)!.length, said).toBeGreaterThanOrEqual(2);
  });

  test.each<[code: string, changes: Partial<PlayerLevel>]>([
    ['noObjects', { objects: [], targets: [] }],
    ['noTargets', { targets: [] }],
    ['nothingSmall', { objects: [{ kind: 'bus', x: 0, z: 5, turn: 90 }], targets: ['bus'] }],
    ['edge', { objects: [cone(11.9, 0)] }],
    ['inWall', { walls: [wall(5, 5, 4)] }],
    ['overlap', { objects: [cone(5, 5), cone(5, 5)] }],
    ['wallAtStart', { walls: [wall(0, 0, 4)] }],
    ['targetBlocked', { walls: [wall(5, 2, 7), wall(5, 8, 7), wall(2, 5, 7, 90), wall(8, 5, 7, 90)] }],
  ])('%s is found in a Level that has it, and names something to show', (code, changes) => {
    const { problems } = checkPlayerLevel({ ...LEVEL, ...changes });
    expect(problems.map((problem) => problem.code)).toContain(code);
    for (const problem of problems) expect(explain(toDraft({ ...LEVEL, ...changes }), problem)).not.toMatch(JARGON);
  });
});

describe('what is said after a change', () => {
  test.each<[said: string, before: Partial<PlayerLevel>, after: Partial<PlayerLevel>]>([
    ['Traffic cone added, 2 m left, 1.5 m up', {}, { objects: [cone(5, 5), cone(-2, -1.5)] }],
    ['Traffic cone deleted', { objects: [cone(1, 1), cone(5, 5), cone(7, 7)] }, { objects: [cone(1, 1), cone(7, 7)] }],
    ['Traffic cone moved, in the middle', {}, { objects: [cone(0, 0)] }],
    ['Traffic cone turned', {}, { objects: [{ ...cone(5, 5), turn: 45 }] }],
    ['Traffic cone is a Target', { targets: [] }, {}],
    ['', {}, {}],
  ])('is “%s”', (said, before, after) => {
    expect(describeChange(at(before), at(after))).toContain(said);
    if (said === '') expect(describeChange(at(before), at(after))).toBe('');
  });

  test('never is silent about a setting', () => {
    const changes: readonly Partial<PlayerLevel>[] = [{ world: 'beach' }, { size: 'large' }, { timeLimit: 90 }, { targets: [] }, { walls: [wall(-5, 5, 4)] }, { bombs: [{ x: -5, z: 5 }] }, { powerUps: [{ type: 'magnet', x: -5, z: 5 }] }];
    for (const change of changes) {
      const [there, back] = [describeChange(at({}), at(change)), describeChange(at(change), at({}))];
      expect([there, back].every((said) => said.length > 0), JSON.stringify(change)).toBe(true);
      expect(there).not.toBe(back);
    }
  });

  test('says where a spot is as it is seen', () => {
    expect([{ x: 0, z: 0 }, { x: -1, z: 0 }, { x: 2.5, z: 3 }].map(describeSpot)).toEqual(['in the middle', '1 m left', '2.5 m right, 3 m down']);
  });
});

describe('a fairer time limit', () => {
  test.each([
    [60, 30, null],
    [60, 7, null],
    [60, 4, 90],
    [120, 100, 35],
    // Nothing fairer is allowed.
    [180, 1, null],
    [30, 28, null],
    [180, 179, 30],
  ])('with %i seconds and %i left is %s', (limit, left, fair) => {
    expect(suggestTime(limit, left)).toBe(fair);
  });

  test('is one that is not questioned again after the same clear', () => {
    for (let limit = 30; limit <= 180; limit += 5) {
      for (let left = 0; left <= limit; left += 1) {
        const fair = suggestTime(limit, left);
        if (fair !== null) expect(suggestTime(fair, fair - (limit - left)), `${limit} ${left}`).toBeNull();
      }
    }
  });
});
