import { groundAt, type Point, type Size, type StageView, zoom } from '../drafts/view.ts';

const apart = ([a, b]: readonly [Point, Point]) => Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
const between = ([a, b]: readonly [Point, Point]) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

/** The view after two fingers have moved, so that what was between them on the ground still is. */
export function pinch(view: StageView, size: Size, before: readonly [Point, Point], after: readonly [Point, Point]): StageView {
  const zoomed = zoom(view, apart(before) / apart(after));
  const wanted = groundAt(view, size, between(before));
  const found = groundAt(zoomed, size, between(after));
  return { ...zoomed, x: zoomed.x + wanted.x - found.x, z: zoomed.z + wanted.z - found.z };
}

/** The view after the ground has been dragged from one point to another. */
export function pan(view: StageView, size: Size, from: Point, to: Point): StageView {
  const [before, after] = [groundAt(view, size, from), groundAt(view, size, to)];
  return { ...view, x: view.x + before.x - after.x, z: view.z + before.z - after.z };
}

/** The same view, but never looking at anything beyond the floor. */
export function keepOver(view: StageView, side: number): StageView {
  const half = side / 2;
  const clamp = (value: number) => Math.min(half, Math.max(-half, value));
  return { ...view, x: clamp(view.x), z: clamp(view.z), distance: Math.min(view.distance, side * 6) };
}
