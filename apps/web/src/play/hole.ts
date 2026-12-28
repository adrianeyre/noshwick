import { BackSide, CircleGeometry, Group, Mesh, MeshBasicMaterial } from 'three';
import { hasRimEffect, RimEffect } from '../cosmetics/rims.ts';
import { createSkin } from '../cosmetics/skins.ts';
import { hasTrail, Trail } from '../cosmetics/trails.ts';
import type { Save } from '../progress/save.ts';
import { createPit } from './ground.ts';
import { type Face, RESTING } from './mood.ts';
import { Nosh } from './nosh.ts';

export type Worn = Save['cosmetics']['worn'];
export const NOTHING_WORN: Worn = { skin: null, trail: null, rim: null };

const FLOOR = '#0a1f1a';
/** Seconds for which the rim stays lit after a swallow, and in which it then dies away. */
const LIT = 0.35;
const FADES = 0.15;
/** How deep it looks, in radii. */
const DEPTH = 2.4;

/**
 * How strongly the rim is lit after a swallow, from 0 to 1. Because it stays lit for a while, many swallows in a row
 * keep it lit and don't make it flash, which it never does more than three times a second.
 */
export function rimGlow(sinceSwallow: number): number {
  return Math.exp(-Math.max(0, sinceSwallow - LIT) / FADES);
}

/** Draws Nosh with the Cosmetics that it wears. It is told where the hole is, and nothing comes back from here. */
export class HoleMeshes {
  readonly group = new Group();
  readonly #hole = new Group();
  readonly #nosh = new Nosh();
  readonly #trail: Trail | null;
  readonly #effect: RimEffect | null;
  readonly #resources: { dispose(): void }[];

  /** `still` is for players who prefer less motion. */
  constructor({ skin: skinId, trail, rim }: Worn, still: boolean) {
    const skin = createSkin(skinId);
    const wall = new Mesh(createPit(), new MeshBasicMaterial({ side: BackSide, ...(skin ? { map: skin.texture } : { vertexColors: true }) }));
    wall.scale.y = DEPTH;
    const floor = new Mesh(new CircleGeometry(1, 64).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: skin?.floor ?? FLOOR }));
    floor.position.y = -DEPTH;
    this.#hole.add(wall, floor, this.#nosh.group);

    this.#trail = trail !== null && hasTrail(trail) ? new Trail(trail) : null;
    this.#effect = rim !== null && hasRimEffect(rim) ? new RimEffect(rim, still) : null;
    this.group.add(this.#hole, ...[this.#trail, this.#effect].flatMap((each) => each?.mesh ?? []));
    this.#resources = [wall.geometry, wall.material, floor.geometry, floor.material, this.#nosh, ...[skin?.texture, this.#trail, this.#effect].flatMap((each) => each ?? [])];
  }

  /** `sinceSwallow` and `seconds` are of play, so that nothing moves while it is paused. The face changes only how Nosh looks. */
  draw(hole: { readonly x: number; readonly z: number; readonly radius: number }, sinceSwallow: number, seconds: number, face: Face = RESTING): void {
    this.#hole.position.set(hole.x, 0, hole.z);
    this.#hole.scale.setScalar(hole.radius);
    this.#nosh.show(face, rimGlow(sinceSwallow));
    this.#trail?.draw(hole, seconds);
    this.#effect?.draw(hole, seconds);
  }

  dispose(): void {
    for (const resource of this.#resources) resource.dispose();
  }
}
