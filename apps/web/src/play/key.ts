import type { Vec3 } from '@noshwick/simulation';
import type { KeySymbol } from '@noshwick/simulation';
import { type BufferGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SYMBOL_PATHS } from './icons.ts';
import { createSolidIcon } from './solid-icon.ts';

/** What every part needs to be, to join them into one. */
function plain(geometry: BufferGeometry): BufferGeometry {
  const single = geometry.index ? geometry.toNonIndexed() : geometry;
  if (single !== geometry) geometry.dispose();
  single.clearGroups();
  return single;
}

/** The furthest that a key leans back, in radians, which is flat to a camera that looks down on it. */
const FLAT = 0.96;

/**
 * A key on its end, with its symbol as the handle, made to fill the box that physics uses for it. The deeper that
 * box is, the further the key leans back to show itself to the camera.
 */
export function createKey(symbol: KeySymbol, size: Vec3): BufferGeometry {
  const block = (width: number, height: number, x: number, y: number) => plain(new RoundedBoxGeometry(width, height, 0.13, 2, 0.04).translate(x, y, 0));
  const parts = [
    plain(createSolidIcon(SYMBOL_PATHS[symbol], 0.2).scale(0.92, 0.92, 0.92).translate(0, 0.5, 0)),
    block(0.16, 0.95, 0, -0.35),
    block(0.3, 0.14, 0.16, -0.7),
    block(0.22, 0.12, 0.13, -0.47),
  ];
  const key = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  key.rotateX(-Math.min(FLAT, Math.atan2(size[2], size[1])));
  key.computeBoundingBox();
  const box = key.boundingBox!;
  const [across, middle] = [box.getSize(new Vector3()), box.getCenter(new Vector3())];
  return key.translate(-middle.x, -middle.y, -middle.z).scale(size[0] / across.x, size[1] / across.y, size[2] / across.z);
}
