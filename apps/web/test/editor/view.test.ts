import { describe, expect, test } from 'vitest';
import { listBodies } from '../../src/drafts/body.ts';
import type { LevelDraft } from '@noshwick/simulation';
import { createDraft, snapTo } from '../../src/drafts/draft.ts';
import { outlineMechanic, outlineSprinklers } from '../../src/editor/outline.ts';
import { groundAt, lookAtItem, pick, pickWithin, showAll, zoom } from '../../src/drafts/view.ts';

const SIZE = { width: 800, height: 600 };
const MIDDLE = { x: 400, y: 300 };

const draft = {
  ...createDraft(),
  objects: { crate: { shape: 'box' as const, size: [2, 2, 2] as [number, number, number], material: 'wood' as const } },
  layout: { width: 32, depth: 32, placements: [{ kind: 'crate', x: 0, z: 0 }, { kind: 'crate', x: 8, z: -6 }] },
};
const bodies = listBodies(draft, new Map());

describe.each([true, false])('looking from above: %s', (above) => {
  const view = showAll(draft, SIZE, above);

  test('the middle of the view is the spot that it looks at', () => {
    const spot = groundAt({ ...view, x: 3, z: -4 }, SIZE, MIDDLE);

    expect(spot.x).toBeCloseTo(3);
    expect(spot.z).toBeCloseTo(-4);
  });

  test('east is to the right and north is up', () => {
    expect(groundAt(view, SIZE, { x: 500, y: 300 }).x).toBeGreaterThan(1);
    expect(groundAt(view, SIZE, { x: 400, y: 200 }).z).toBeLessThan(-1);
  });

  test('the whole Level is in view', () => {
    const [topLeft, bottomRight] = [groundAt(view, SIZE, { x: 0, y: 0 }), groundAt(view, SIZE, { x: 800, y: 600 })];

    expect(topLeft.x).toBeLessThan(-16);
    expect(topLeft.z).toBeLessThan(-16);
    expect(bottomRight.x).toBeGreaterThan(16);
    expect(bottomRight.z).toBeGreaterThan(16);
  });

  test('a click finds the object there, or nothing on bare ground', () => {
    expect(pick(view, SIZE, MIDDLE, bodies)).toEqual({ list: 'placements', index: 0 });
    expect(pick(lookAtItem(view, draft, { list: 'placements', index: 1 }), SIZE, MIDDLE, bodies)).toEqual({ list: 'placements', index: 1 });
    expect(pick({ ...view, x: -10 }, SIZE, MIDDLE, bodies)).toBeUndefined();
  });

  test('a rectangle finds what is inside it, whichever way it is drawn', () => {
    expect(pickWithin(view, SIZE, { x: 0, y: 0 }, { x: 800, y: 600 }, bodies)).toHaveLength(2);
    expect(pickWithin(view, SIZE, { x: 430, y: 330 }, { x: 370, y: 270 }, bodies)).toEqual([{ list: 'placements', index: 0 }]);
  });
});

test('zooming stops before the camera is in the ground or out of sight', () => {
  const view = showAll(draft, SIZE, false);

  expect(zoom(view, 0.0001).distance).toBe(5);
  expect(zoom(view, 10_000).distance).toBe(600);
});

test('things go to the nearest line of the grid, or anywhere without one', () => {
  expect(snapTo(1.3, 0.5)).toBe(1.5);
  expect(snapTo(1.3, 0)).toBe(1.3);
});

test('an unfinished object still has somewhere to be drawn', () => {
  const broken = { ...draft, layout: { ...draft.layout, placements: [{ kind: 'ghost', x: null as unknown as number, z: 2 }] } };

  expect(listBodies(broken, new Map())[0]!.body).toMatchObject({ size: [1, 1, 1], position: [0, 0.5, 2] });
});

/** A Level with one sprinkler that faces east. */
const withSprinkler = (settings: object): LevelDraft => ({
  ...draft,
  mechanics: [{ type: 'sprinkler', kinds: ['hose'], reach: 6, ...settings }],
  layout: { ...draft.layout, placements: [{ kind: 'hose', x: 2, z: 1, turn: 90 }, { kind: 'crate', x: 0, z: 0 }] },
});

describe('where a Mechanic acts', () => {
  test('is drawn from what its settings are called, so that a new one is too', () => {
    const [belt] = outlineMechanic(undefined, { type: 'anything', x: 5, z: 0, length: 4, width: 2, direction: 90 });

    // Turned from the x axis to the z axis, its length runs along z.
    expect(Math.max(...belt!.map(([, z]) => z))).toBeCloseTo(2);
    expect(Math.max(...belt!.map(([x]) => x))).toBeCloseTo(6);
  });

  test('a line that needs three points is a loop', () => {
    const route = [[0, 0], [5, 0], [5, 5]];

    expect(outlineMechanic({ properties: { route: { minItems: 3 } } }, { route })[0]).toEqual([...route, [0, 0]]);
    expect(outlineMechanic({ properties: { route: { minItems: 2 } } }, { route })[0]).toEqual(route);
  });

  test('is around each stretch of water', () => {
    const [pool, ...others] = outlineMechanic(undefined, { type: 'tide', direction: 0, water: [{ x: 3, z: -2, width: 8, depth: 4 }] });

    expect(others).toEqual([]);
    expect(pool).toEqual([[-1, -4], [7, -4], [7, 0], [-1, 0], [-1, -4]]);
  });

  test('a line that says it is closed is a loop too', () => {
    const path = [[0, 0], [5, 0], [5, 5]];

    expect(outlineMechanic(undefined, { path, closed: true })[0]).toEqual([...path, [0, 0]]);
    expect(outlineMechanic(undefined, { path, closed: false })[0]).toEqual(path);
  });

  test('is nowhere for one that acts everywhere, such as wind', () => {
    expect(outlineMechanic(undefined, { type: 'wind', direction: 0, strength: 1 })).toEqual([]);
  });

  test('is around each sprinkler: a slice for every jet, or a circle once it goes round', () => {
    const [jet, ...others] = outlineSprinklers(withSprinkler({ spread: 20 }));

    expect(others).toEqual([]);
    expect(Math.max(...jet!.map(([x]) => x))).toBeCloseTo(8, 1);
    expect(Math.min(...jet!.map(([x]) => x))).toBe(2);
    expect(outlineSprinklers(withSprinkler({ jets: 3 }))).toHaveLength(3);
    const [round] = outlineSprinklers(withSprinkler({ sweep: 360 }));
    expect(Math.min(...round!.map(([x]) => x))).toBeCloseTo(-4, 5);
    expect(outlineSprinklers(withSprinkler({ reach: null }))).toEqual([]);
  });
});
