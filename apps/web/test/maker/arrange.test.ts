import { CATALOGUE, countThings, createPlayerLevel, MOST_THINGS, PLAYER_WORLDS, readPlayerLevel } from '@noshwick/levels/player';
import { checkDraft, fromDraft, toDraft } from '@noshwick/levels/player-check';
import type { LevelDraft } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { listItems, readItem } from '../../src/drafts/draft.ts';
import { type Arranged, changeWorld, type Choice, copyItem, countItems, moveTo, placeChoice, resizeFloor, resizeWall, turnItem } from '../../src/maker/arrange.ts';

const EMPTY = toDraft(createPlayerLevel('city', [0, 0]));
const CONE: Choice = { type: 'object', kind: 'traffic cone' };
const WALL: Choice = { type: 'wall' };

function place(draft: LevelDraft, choice: Choice, x: number, z: number): Arranged {
  return placeChoice(draft, choice, { x, z })!;
}
const placed = ({ draft, selection }: Arranged) => readItem(draft, selection[0]!)!;

describe('placing', () => {
  test('puts a thing on the nearest spot of the grid and selects it', () => {
    expect(placed(place(EMPTY, CONE, 3.2, -2.8))).toEqual({ kind: 'traffic cone', x: 3, z: -3, turn: 0 });
  });

  test('finds room beside what is there already', () => {
    let draft = EMPTY;
    for (let count = 0; count < 12; count += 1) ({ draft } = place(draft, count % 3 === 0 ? { type: 'object', kind: 'car' } : CONE, 5, 5));
    expect(countItems(draft)).toBe(12);
    expect(checkDraft({ ...draft, targets: ['traffic cone'] }).problems).toEqual([]);
  });

  test('keeps a wall from where the hole starts', () => {
    const { draft } = place(place(EMPTY, CONE, 6, 6).draft, WALL, 0, 0);
    expect(checkDraft({ ...draft, targets: ['traffic cone'] }).problems).toEqual([]);
  });

  test('keeps everything where the hole can get to it, even far outside the floor', () => {
    for (const choice of [CONE, WALL, { type: 'bomb' }, { type: 'power-up', powerUp: 'magnet' }] as const) {
      const { draft } = place(place(EMPTY, CONE, 0, 5).draft, choice, 500, -500);
      expect(checkDraft({ ...draft, targets: ['traffic cone'] }).problems, choice.type).toEqual([]);
    }
  });

  test('stops when the Level is full, for copies too', () => {
    const spots = Array.from({ length: MOST_THINGS }, (_, index) => ({ kind: 'traffic cone', x: (index % 15) - 7, z: Math.floor(index / 15) - 5, turn: 0 }));
    const full = { ...EMPTY, layout: { ...EMPTY.layout, placements: spots } };
    expect(placeChoice(full, CONE, { x: 0, z: 0 })).toBeUndefined();
    expect(copyItem(full, { list: 'placements', index: 0 })).toBeUndefined();
  });
});

describe('changing', () => {
  test('a copy stands beside the first, turned the same way', () => {
    const { draft, selection } = place(EMPTY, { type: 'object', kind: 'bench' }, 4, 4);
    const copied = copyItem(turnItem(draft, selection[0]!), selection[0]!)!;
    expect(placed(copied)).toMatchObject({ kind: 'bench', turn: 45 });
    expect(checkDraft({ ...copied.draft, targets: ['bench'] }).problems.filter(({ code }) => code === 'overlap')).toEqual([]);
  });

  test('a wall goes no further than the shortest and the longest', () => {
    const { draft, selection: [ref] } = place(EMPTY, WALL, 5, 5);
    const resize = (by: number) => readItem(Array.from({ length: 30 }).reduce<LevelDraft>((wall) => resizeWall(wall, ref!, by), draft), ref!)!;
    expect([resize(-1), resize(1)]).toEqual([expect.objectContaining({ length: 1 }), expect.objectContaining({ length: 20 })]);
  });

  test('a bomb can be moved but has no side to turn', () => {
    const { draft, selection: [ref] } = place(EMPTY, { type: 'bomb' }, 5, 5);
    expect(turnItem(draft, ref!)).toBe(draft);
    expect(readItem(moveTo(draft, ref!, { x: -3.1, z: 2 }), ref!)).toMatchObject({ x: -3, z: 2 });
    // A move of less than a step is no change, so it leaves nothing to undo.
    expect(moveTo(draft, ref!, { x: 5.1, z: 5 })).toBe(draft);
  });

  test('a smaller floor and back loses nothing, nor does another World', () => {
    const { draft } = place(resizeFloor(EMPTY, 'large'), CONE, 18, 18);
    const small = resizeFloor(draft, 'small');
    expect(checkDraft({ ...small, targets: ['traffic cone'] }).problems).toMatchObject([{ code: 'edge' }]);
    expect(resizeFloor(small, 'large')).toEqual(draft);
    expect(changeWorld(changeWorld(draft, 'beach'), 'city')).toEqual(draft);
  });
});

/** Numbers that look random and are the same in every run. */
function createNumbers(seed: number): (most: number) => number {
  let state = seed;
  return (most) => {
    state = (state * 1_103_515_245 + 12_345) % 2_147_483_648;
    return Math.floor((state / 2_147_483_648) * most);
  };
}

test('whatever is done in the Level maker, the Level can be read again as it is', () => {
  for (let seed = 1; seed <= 12; seed += 1) {
    const pick = createNumbers(seed);
    const world = PLAYER_WORLDS[pick(PLAYER_WORLDS.length)]!;
    const { kinds } = CATALOGUE.worlds[world]!;
    let draft = toDraft(createPlayerLevel(world, [0, 0]));
    for (let step = 0; step < 60; step += 1) {
      const items = listItems(draft);
      const ref = items[pick(Math.max(items.length, 1))];
      const spot = { x: pick(80) - 40, z: pick(80) - 40 };
      const choices: readonly Choice[] = [{ type: 'object', kind: kinds[pick(kinds.length)]! }, WALL, { type: 'bomb' }, { type: 'power-up', powerUp: 'freeze' }];
      const change = pick(6);
      if (!ref || change < 2) draft = placeChoice(draft, choices[pick(choices.length)]!, spot)?.draft ?? draft;
      else if (change === 2) draft = moveTo(draft, ref, spot);
      else if (change === 3) draft = turnItem(draft, ref);
      else if (change === 4) draft = resizeWall(draft, ref, pick(5) - 2);
      else draft = resizeFloor(copyItem(draft, ref)?.draft ?? draft, (['small', 'medium', 'large'] as const)[pick(3)]!);
    }
    const level = fromDraft(draft, [1, 2]);
    expect(readPlayerLevel(JSON.parse(JSON.stringify(level)))).toEqual({ level });
    expect(countThings(level)).toBe(countItems(draft));
  }
});
