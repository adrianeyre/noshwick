import type { LevelDraft } from '@noshwick/simulation';
import { Box3, Matrix4, PerspectiveCamera, Plane, Ray, Vector3 } from 'three';
import { CAMERA_ANGLE, FIELD_OF_VIEW } from '../play/view.ts';
import { boxMatrix, type PlacedBody } from './body.ts';
import { readItem, type ItemRef } from './draft.ts';

/** Where whoever arranges the Level is looking. */
export interface StageView {
  /** The spot on the ground in the middle of the view. */
  readonly x: number;
  readonly z: number;
  /** Metres from there to the camera. */
  readonly distance: number;
  /** Whether it looks straight down instead of at the game's own angle. */
  readonly above: boolean;
}

export interface Size {
  readonly width: number;
  readonly height: number;
}

/** A point in the view, in CSS pixels from its top left corner. */
export interface Point {
  readonly x: number;
  readonly y: number;
}

const NEAREST = 5;
const FURTHEST = 600;
/** Room around the Level when all of it is shown. At a slant, its near edge looks longer and needs more. */
const MARGIN = { above: 1.1, slanted: 1.35 };

const radians = (degrees: number) => (degrees * Math.PI) / 180;

export function placeCamera(camera: PerspectiveCamera, { x, z, distance, above }: StageView, { width, height }: Size): void {
  const angle = radians(above ? 90 : CAMERA_ANGLE);
  camera.fov = FIELD_OF_VIEW;
  camera.aspect = width / height;
  camera.near = distance / 50;
  camera.far = distance * 20;
  camera.position.set(x, Math.sin(angle) * distance, z + Math.cos(angle) * distance);
  // North stays at the top of the screen, even when looking straight down.
  camera.up.set(0, Math.cos(angle), -Math.sin(angle));
  camera.lookAt(x, 0, z);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

function cameraFor(view: StageView, size: Size): PerspectiveCamera {
  const camera = new PerspectiveCamera();
  placeCamera(camera, view, size);
  return camera;
}

function rayAt(view: StageView, size: Size, { x, y }: Point): Ray {
  const camera = cameraFor(view, size);
  const towards = new Vector3((x / size.width) * 2 - 1, 1 - (y / size.height) * 2, 0.5).unproject(camera);
  return new Ray(camera.position, towards.sub(camera.position).normalize());
}

const GROUND = new Plane(new Vector3(0, 1, 0));

/** The spot on the ground that is drawn at a point in the view. */
export function groundAt(view: StageView, size: Size, point: Point): { x: number; z: number } {
  const spot = rayAt(view, size, point).intersectPlane(GROUND, new Vector3());
  return spot ? { x: spot.x, z: spot.z } : { x: view.x, z: view.z };
}

const UNIT = new Box3(new Vector3(-0.5, -0.5, -0.5), new Vector3(0.5, 0.5, 0.5));

/** The nearest item at a point in the view. */
export function pick(view: StageView, size: Size, point: Point, bodies: readonly PlacedBody[]): ItemRef | undefined {
  const ray = rayAt(view, size, point);
  let nearest = Infinity;
  let found: ItemRef | undefined;
  for (const { ref, body } of bodies) {
    const box = boxMatrix(body);
    const hit = ray.clone().applyMatrix4(new Matrix4().copy(box).invert()).intersectBox(UNIT, new Vector3());
    if (!hit) continue;
    const away = hit.applyMatrix4(box).distanceTo(ray.origin);
    if (away >= nearest) continue;
    nearest = away;
    found = ref;
  }
  return found;
}

/** Everything whose middle is inside a rectangle drawn from one point in the view to another. */
export function pickWithin(view: StageView, size: Size, from: Point, to: Point, bodies: readonly PlacedBody[]): ItemRef[] {
  const camera = cameraFor(view, size);
  const [left, right] = [Math.min(from.x, to.x), Math.max(from.x, to.x)];
  const [top, bottom] = [Math.min(from.y, to.y), Math.max(from.y, to.y)];
  return bodies.flatMap(({ ref, body }) => {
    const middle = new Vector3(...body.position).project(camera);
    const x = ((middle.x + 1) / 2) * size.width;
    const y = ((1 - middle.y) / 2) * size.height;
    return x >= left && x <= right && y >= top && y <= bottom ? [ref] : [];
  });
}

export function zoom(view: StageView, by: number): StageView {
  return { ...view, distance: Math.min(FURTHEST, Math.max(NEAREST, view.distance * by)) };
}

/** A side of the Level, which may still be blank. */
const side = (value: number) => (Number.isFinite(value) ? Math.max(1, value) : 1);

/** The view that shows the whole Level. */
export function showAll({ layout: { width, depth } }: LevelDraft, { width: across, height }: Size, above: boolean): StageView {
  const tall = Math.max(side(depth), side(width) / (across / height));
  return zoom({ x: 0, z: 0, distance: (tall * (above ? MARGIN.above : MARGIN.slanted)) / (2 * Math.tan(radians(FIELD_OF_VIEW / 2))), above }, 1);
}

/** The same view, moved so that an item is in the middle. */
export function lookAtItem(view: StageView, draft: LevelDraft, ref: ItemRef): StageView {
  const item = readItem(draft, ref);
  return item && Number.isFinite(item.x) && Number.isFinite(item.z) ? { ...view, x: item.x, z: item.z } : view;
}
