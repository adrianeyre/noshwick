import type { LevelDraft } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import {
  addItems, changeItems, copyItems, createDraft, deleteItems, dragItems, duplicateItems, findHiddenPlacements, itemAt, listItems, moveItems, pathOf, readItem, readSpecs, setAt,
  turnItems,
} from '../../src/drafts/draft.ts';

const first = (index: number, list: 'placements' | 'scenery' | 'obstacles' | 'powerUps' = 'placements') => ({ list, index });

/** A Level with something in each list. */
function busy(): LevelDraft {
  return {
    ...createDraft(),
    objects: { crate: { shape: 'box', size: [1, 1, 1], material: 'wood' } },
    targets: ['crate'],
    layout: {
      width: 40,
      depth: 40,
      placements: [{ kind: 'crate', x: 0, z: 0 }, { kind: 'crate', x: 4, z: 0, turn: 90 }, { kind: 'crate', x: 1, z: 1, turn: 'random' }],
      scenery: [{ kind: 'barn', x: 0, z: -30 }],
    },
    obstacles: [{ type: 'heavy', kind: 'crate', speed: 0.5, seconds: 2 }, { type: 'bomb', x: 5, z: 5, scale: 0.5, seconds: 2 }],
    powerUps: [{ type: 'magnet', x: -5, z: 5 }],
  };
}

describe('arranging', () => {
  test('everything that stands somewhere can be arranged, and a rule cannot', () => {
    expect(listItems(busy())).toEqual([first(0), first(1), first(2), first(0, 'scenery'), first(1, 'obstacles'), first(0, 'powerUps')]);
  });

  test('moving moves only the selection, and leaves the original as it was', () => {
    const level = busy();
    const moved = moveItems(level, [first(0), first(0, 'powerUps')], 1.004, -2);

    expect(readItem(moved, first(0))).toMatchObject({ x: 1, z: -2 });
    expect(readItem(moved, first(0, 'powerUps'))).toMatchObject({ x: -4, z: 3 });
    expect(moved.layout.placements[1]).toBe(level.layout.placements[1]);
    expect(level).toEqual(busy());
  });

  test('dragging lands the first on the grid, and the others keep their places around it', () => {
    const start = moveItems(busy(), [first(1)], 0.3, 0);
    const dragged = dragItems(start, [first(0), first(1)], 1.1, 0.2, 0.5);

    expect(readItem(dragged, first(0))).toMatchObject({ x: 1, z: 0 });
    expect(readItem(dragged, first(1))).toMatchObject({ x: 5.3, z: 0 });
    expect(dragItems(start, [], 1, 1, 0.5)).toBe(start);
  });

  test('duplicating returns the copies, and keeps the originals', () => {
    const { draft, added } = duplicateItems(busy(), [first(1)], 1, 1);

    expect(added).toEqual([first(3)]);
    expect(readItem(draft, first(3))).toEqual({ kind: 'crate', x: 5, z: 1, turn: 90 });
    expect(draft.layout.placements.slice(0, 3)).toEqual(busy().layout.placements);
  });

  test('one object turns on the spot', () => {
    expect(readItem(turnItems(busy(), [first(1)], 135), first(1))).toEqual({ kind: 'crate', x: 4, z: 0, turn: -135 });
  });

  test('several turn together about their middle, the same way as each of them', () => {
    const turned = turnItems(busy(), [first(0), first(1)], 90);

    // An object's front goes from +z to +x, and so does the group.
    expect(readItem(turned, first(0))).toMatchObject({ x: 2, z: 2, turn: 90 });
    expect(readItem(turned, first(1))).toMatchObject({ x: 2, z: -2, turn: 180 });
  });

  test('a random turn stays random, and what cannot turn gets no turn', () => {
    const turned = turnItems(busy(), [first(2), first(1, 'obstacles')], 90);

    expect(readItem(turned, first(2))!.turn).toBe('random');
    expect(readItem(turned, first(1, 'obstacles'))).not.toHaveProperty('turn');
  });

  test('a copy goes beside the original with all its settings, and takes its kind to another Level', () => {
    const level = busy();
    const copies = copyItems(level, [first(1), first(0, 'scenery')]);

    const same = addItems(level, copies, 1, 1);
    expect(same.added).toEqual([first(3), first(1, 'scenery')]);
    expect(readItem(same.draft, first(3))).toEqual({ kind: 'crate', x: 5, z: 1, turn: 90 });

    const other = addItems(createDraft(), copies).draft;
    expect(other.objects).toEqual(level.objects);
    expect(other.layout.scenery).toHaveLength(1);
  });

  test('deleting takes out only the selection', () => {
    const left = deleteItems(busy(), [first(0), first(2), first(1, 'obstacles')]);

    expect(left.layout.placements).toEqual([busy().layout.placements[1]]);
    expect(left.obstacles).toEqual([busy().obstacles![0]]);
  });

  test('a setting changes in everything selected', () => {
    const changed = changeItems(busy(), [first(0), first(1)], (item) => ({ ...item, raised: 2 }));

    expect(changed.layout.placements.map(({ raised }) => raised)).toEqual([2, 2, undefined]);
  });

  test('taking a setting out brings back its default', () => {
    expect(setAt(busy(), ['layout', 'placements', 1, 'turn'], undefined).layout.placements[1]).toEqual({ kind: 'crate', x: 4, z: 0 });
  });

  test('a path leads to its item', () => {
    expect(itemAt([...pathOf(first(1, 'obstacles')), 'x'])).toEqual(first(1, 'obstacles'));
    expect(itemAt(['layout', 'width'])).toBeUndefined();
  });
});

test('mass can be measured while other things are still wrong', () => {
  const level = setAt(busy(), ['layout', 'placements', 0, 'kind'], 'cow');

  expect(readSpecs(level)).toHaveLength(2);
});

test('what hides beneath furniture is found, also while another kind is unfinished', () => {
  const box: LevelDraft['objects'][string] = { shape: 'box', size: [2, 1, 2], material: 'wood' };
  const level: LevelDraft = {
    ...createDraft(),
    objects: { unfinished: { ...box, size: [1, 0, 1] }, bed: box, sock: { ...box, size: [0.4, 0.2, 0.4] } },
    layout: { width: 20, depth: 20, placements: [{ kind: 'unfinished', x: 5, z: 5 }, { kind: 'bed', x: 0, z: -4 }, { kind: 'sock', x: 0.2, z: -4 }, { kind: 'sock', x: 4, z: -4 }] },
    mechanics: [{ type: 'hide', under: ['bed'] }],
  };

  expect([...findHiddenPlacements(level)]).toEqual([2]);
  expect([...findHiddenPlacements({ ...level, mechanics: [] })]).toEqual([]);
});
