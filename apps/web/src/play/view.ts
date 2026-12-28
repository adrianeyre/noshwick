import { rotate, type Hole, type ObjectState, type Pose, type SimulationState, type Vec3 } from '@noshwick/simulation';
import { Quaternion, Vector3 } from 'three';
import { DRAG_SPEED } from './steering.ts';

// The angle, distance and smoothing chosen in Phase 0.
/** How steeply the camera looks down, in degrees. 90 is straight down. */
export const CAMERA_ANGLE = 55;
/** Metres from the camera to a hole with a radius of 1 m, on a square screen. */
const DISTANCE = 13;
/** Seconds the camera takes to cover most of the way to where it should be. */
export const CAMERA_SMOOTHING = 0.25;
/** Vertical, in degrees. */
export const FIELD_OF_VIEW = 40;
/** Narrower screens pull the camera back, so that the hole never fills the width. */
const COMFORTABLE_ASPECT = 0.85;
/** Below 1, so that the hole looks a little bigger on the screen at each Tier. */
const PULL_BACK = 0.85;

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** Share of the screen's height by which the hole sits above the middle, clear of a thumb. */
export function holeLift(aspect: number): number {
  return aspect >= 1 ? 0.03 : 0.1;
}

/** How much larger than at the first Tier everything around the hole needs to be, to look the same size. */
export function viewScale(holeRadius: number): number {
  return holeRadius ** PULL_BACK;
}

/** Metres from the camera to the hole. */
export function cameraDistance(holeRadius: number, aspect: number): number {
  return DISTANCE * viewScale(holeRadius) * Math.max(1, COMFORTABLE_ASPECT / aspect);
}

/** From the hole to the camera, which always looks north from the south. */
export function cameraOffset(distance: number): Vec3 {
  return [0, Math.sin(radians(CAMERA_ANGLE)) * distance, Math.cos(radians(CAMERA_ANGLE)) * distance];
}

export interface Overview {
  /** Where on the ground to look. */
  readonly x: number;
  readonly z: number;
  /** Metres from there to the camera. */
  readonly distance: number;
}

/** Metres of ground to show around the hole and a Landmark. */
const AROUND = 3;

/** The view that shows a Landmark from bottom to top together with the hole. */
export function overviewOf([width, height, depth]: Vec3, at: { x: number; z: number }, hole: Hole, aspect: number): Overview {
  const reach = Math.hypot(width, depth) / 2;
  // On the screen, the top of something tall is where the ground some way behind it would be.
  const behind = height / Math.tan(radians(CAMERA_ANGLE));
  const left = Math.min(at.x - reach, hole.x - hole.radius) - AROUND;
  const right = Math.max(at.x + reach, hole.x + hole.radius) + AROUND;
  const back = Math.min(at.z - reach - behind, hole.z - hole.radius) - AROUND;
  const front = Math.max(at.z + reach, hole.z + hole.radius) + AROUND;
  const tall = Math.max((front - back) * Math.sin(radians(CAMERA_ANGLE)), (right - left) / aspect);
  // Whatever stands up is nearer to the camera than the ground behind it, and so looks larger.
  const distance = tall / (2 * Math.tan(radians(FIELD_OF_VIEW / 2))) + height * Math.sin(radians(CAMERA_ANGLE)) * 0.5;
  return { x: (left + right) / 2, z: (back + front) / 2, distance };
}

/** The share of the remaining way to cover in this frame. It gives the same motion at any frame rate. */
export function smoothingShare(seconds: number, smoothing: number): number {
  return 1 - Math.exp(-seconds / smoothing);
}

/** Seconds in which the camera draws back or comes closer for players who prefer less motion, too slowly to feel like a rush. */
const STILL_ZOOM = 1.2;
/** How far away a new view is before the camera goes there at once instead of rushing across: a share of its distance, and a ratio of distances. */
const FAR_AWAY = 0.35;
const FAR_CLOSER = 1.5;

/**
 * Where the camera is in the next frame, on its way from the last view to the one wanted. The first view has a
 * distance of 0. `still` is for players who prefer less motion: the camera stays with the hole, which they move
 * themselves, but changes its distance slowly, and cuts to another view instead of flying there.
 */
export function moveCamera(last: Overview, wanted: Overview, seconds: number, still: boolean): Overview {
  if (last.distance === 0) return wanted;
  if (still) {
    const ratio = wanted.distance / last.distance;
    const isElsewhere = Math.hypot(wanted.x - last.x, wanted.z - last.z) > FAR_AWAY * wanted.distance;
    if (isElsewhere || ratio > FAR_CLOSER || ratio < 1 / FAR_CLOSER) return wanted;
  }
  const share = smoothingShare(seconds, CAMERA_SMOOTHING);
  return {
    x: last.x + (wanted.x - last.x) * share,
    z: last.z + (wanted.z - last.z) * share,
    distance: last.distance + (wanted.distance - last.distance) * (still ? smoothingShare(seconds, STILL_ZOOM) : share),
  };
}

/**
 * The hole that the camera follows. Between two Waves of Endless it goes home by itself, which would sweep the view
 * along. `still` therefore gives where it is going, so that the camera cuts there.
 */
export function holeToFollow({ endless, aim }: Pick<SimulationState, 'endless' | 'aim'>, hole: Hole, still: boolean): Hole {
  return still && endless?.refill ? { ...aim, radius: 1 } : hole;
}

/** Converts a drag in CSS pixels to metres along the ground. */
export function dragToGround(drag: { x: number; y: number }, distance: number, screenHeight: number): { x: number; z: number } {
  const metresPerPixel = (2 * distance * Math.tan(radians(FIELD_OF_VIEW / 2))) / screenHeight;
  const scale = metresPerPixel * DRAG_SPEED;
  // The ground is seen at a slant, so a vertical drag covers more of it.
  return { x: drag.x * scale, z: (drag.y * scale) / Math.sin(radians(CAMERA_ANGLE)) };
}

/** The place on the ground that is at a point of the screen, in CSS pixels from its top left, or null if only sky is there. */
export function groundAt({ x, z, distance }: Overview, point: { x: number; y: number }, screen: { width: number; height: number }): { x: number; z: number } | null {
  const [sine, cosine] = [Math.sin(radians(CAMERA_ANGLE)), Math.cos(radians(CAMERA_ANGLE))];
  const slope = Math.tan(radians(FIELD_OF_VIEW / 2));
  const aspect = screen.width / screen.height;
  const across = ((2 * point.x) / screen.width - 1) * slope * aspect;
  const up = (1 - 2 * (point.y / screen.height + holeLift(aspect))) * slope;
  // How far a line from the camera through the point goes down for each metre that it goes forward.
  const down = sine - up * cosine;
  if (down < 0.05) return null;
  const length = (sine * distance) / down;
  return { x: x + across * length, z: z + cosine * distance - (cosine + up * sine) * length };
}

/** The hole part of the way between two steps. */
export function holeBetween(from: Hole, to: Hole, between: number): Hole {
  const mix = (a: number, b: number) => a + (b - a) * between;
  return { x: mix(from.x, to.x), z: mix(from.z, to.z), radius: mix(from.radius, to.radius) };
}

const nextPosition = new Vector3();
const nextRotation = new Quaternion();

/** Writes an object's pose part of the way between two steps. */
export function poseBetween(from: Pose, to: Pose, between: number, position: Vector3, rotation: Quaternion): void {
  position.set(...from.position).lerp(nextPosition.set(...to.position), between);
  rotation.set(...from.rotation).slerp(nextRotation.set(...to.rotation), between);
}

/** Turns a point in the Level into the object's own axes. */
export function toLocal(point: Vec3, { position, rotation: [x, y, z, w] }: Pose): Vec3 {
  return rotate([point[0] - position[0], point[1] - position[1], point[2] - position[2]], [-x, -y, -z, w]);
}

/** The share of a line at its end that may be inside an object, which then stands on that point and doesn't hide it. */
const STANDS_ON = 0.02;

/** As much of something as says whether it is in the way. */
export type Standing = Pick<ObjectState, 'phase' | 'position' | 'rotation'> & { readonly spec: Pick<ObjectState['spec'], 'size'> };

/** Whether a straight line passes through an object and out again before it ends. */
function crosses(from: Vec3, to: Vec3, object: Standing): boolean {
  const start = toLocal(from, object);
  const end = toLocal(to, object);
  let enter = 0;
  let leave = 1;
  for (const axis of [0, 1, 2] as const) {
    const half = object.spec.size[axis] / 2;
    const step = end[axis] - start[axis];
    if (step === 0) {
      if (Math.abs(start[axis]) > half) return false;
      continue;
    }
    const a = (-half - start[axis]) / step;
    const b = (half - start[axis]) / step;
    enter = Math.max(enter, Math.min(a, b));
    leave = Math.min(leave, Math.max(a, b));
  }
  return enter < leave && leave < 1 - STANDS_ON;
}

/** Points across the opening that the player needs to see. */
const SIGHT_LINES = [
  [0, 0],
  [0.7, 0],
  [-0.7, 0],
  [0, 0.7],
  [0, -0.7],
] as const;

/** Whether a tall object stands between the camera and the hole. */
export function hidesHole(object: Standing, camera: Vec3, hole: Hole): boolean {
  if (object.phase !== 'standing') return false;
  const [x, middle, z] = object.position;
  // Low objects never cover enough of the hole to matter, and one that is tipping in should stay solid.
  if (middle < hole.radius * 0.75 || Math.hypot(x - hole.x, z - hole.z) < hole.radius) return false;
  return SIGHT_LINES.some(([across, along]) =>
    crosses(camera, [hole.x + across * hole.radius, 0, hole.z + along * hole.radius], object),
  );
}
