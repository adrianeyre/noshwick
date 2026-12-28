import type { LevelFile } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { createPatches } from '../src/play/surfaces.ts';

type Layout = LevelFile['layout']['ground'];
const road = (changes: Partial<Layout['paths'][number]> = {}): Layout => ({
  surface: 'paving',
  areas: [],
  paths: [{ surface: 'road', points: [[-10, -10], [10, -10], [10, 10], [-10, 10]], width: 4, closed: true, corner: 4, ...changes }],
});

function corners(layout: Layout) {
  const position = createPatches(layout)[0]!.geometry.getAttribute('position');
  return Array.from({ length: position.count }, (_, index) => [position.getX(index), position.getZ(index)] as const);
}

describe('paths', () => {
  test('a strip is as wide as the Level says, all the way along', () => {
    const points = corners(road());

    for (let index = 0; index < points.length; index += 2) {
      const [a, b] = [points[index]!, points[index + 1]!];
      expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeGreaterThan(3.99);
      expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(4.3);
    }
  });

  test('a closed strip ends exactly where it starts', () => {
    const points = corners(road());

    for (const side of [0, 1]) {
      expect(points.at(side - 2)![0]).toBeCloseTo(points[side]![0], 5);
      expect(points.at(side - 2)![1]).toBeCloseTo(points[side]![1], 5);
    }
  });

  test('its dashes meet where it joins itself', () => {
    const run = createPatches(road())[0]!.geometry.getAttribute('run');

    expect(run.getX(0)).toBe(0);
    expect(run.getX(run.count - 1)).toBeCloseTo(Math.round(run.getX(run.count - 1)), 4);
  });

  test('an open strip stops at its last point', () => {
    const points = corners(road({ points: [[0, 0], [8, 0]], closed: false }));

    expect(Math.max(...points.map(([x]) => x))).toBe(8);
    expect(Math.min(...points.map(([x]) => x))).toBe(0);
  });
});

test('every triangle faces up, for strips and turned areas', () => {
  const layout = { ...road(), areas: [{ surface: 'grass' as const, x: 3, z: 2, width: 6, depth: 2, turn: 90 }] };

  for (const { geometry } of createPatches(layout)) {
    const position = geometry.getAttribute('position');
    const index = geometry.getIndex()!;
    for (let start = 0; start < index.count; start += 3) {
      const [a, b, c] = [0, 1, 2].map((corner) => index.getX(start + corner)) as [number, number, number];
      const [abX, abZ] = [position.getX(b) - position.getX(a), position.getZ(b) - position.getZ(a)];
      const [acX, acZ] = [position.getX(c) - position.getX(a), position.getZ(c) - position.getZ(a)];
      expect(abZ * acX - abX * acZ).toBeGreaterThan(0);
    }
  }
});

test('an area turned a quarter reaches along the other axis', () => {
  const points = corners({ surface: 'meadow', paths: [], areas: [{ surface: 'grass', x: 3, z: 2, width: 6, depth: 2, turn: 90 }] });

  expect(Math.max(...points.map(([x]) => x))).toBeCloseTo(4);
  expect(Math.max(...points.map(([, z]) => z))).toBeCloseTo(5);
});
