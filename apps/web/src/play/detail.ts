import { type Detail, DETAILS } from '@noshwick/models';
import type { Vec3 } from '@noshwick/simulation';
import { FIELD_OF_VIEW } from './view.ts';

// Detail follows how large things are drawn, not how far away they are, because the camera pulls back as the hole
// grows and screens differ. It is only drawn, and nothing here can reach the simulation (ADR-0001).

/** Physical pixels for each metre from which each level of detail is worth drawing. A texture has about 300, 150 and 75. */
const WORTH: Readonly<Record<Detail, number>> = { high: 90, medium: 45, low: 0 };
/** The share by which something must be past the line before it changes, or it would flicker while standing on it. */
const RELUCTANCE = 0.12;

/** Physical pixels that a metre covers at a distance from the camera, on a screen so many physical pixels high. */
export function pixelsPerMetre(distance: number, height: number): number {
  return height / (2 * Math.max(distance, 0.1) * Math.tan((FIELD_OF_VIEW * Math.PI) / 360));
}

/** The level of detail for something, given what it has now and the best that the quality level allows. */
export function chooseDetail(pixels: number, current: Detail | undefined, best: Detail): Detail {
  const from = DETAILS.indexOf(best);
  const now = current === undefined ? -1 : DETAILS.indexOf(current);
  const found = DETAILS.findIndex((detail, index) => {
    if (index < from) return false;
    const has = now !== -1 && now <= index;
    return pixels >= WORTH[detail] * (now === -1 ? 1 : has ? 1 - RELUCTANCE : 1 + RELUCTANCE);
  });
  return DETAILS[found] ?? 'low';
}

/** Metres from the camera to the nearest that any part of something may be. */
export function distanceTo(eye: Vec3, x: number, y: number, z: number, [width, height, depth]: Vec3): number {
  return Math.hypot(eye[0] - x, eye[1] - y, eye[2] - z) - Math.hypot(width, height, depth) / 2;
}
