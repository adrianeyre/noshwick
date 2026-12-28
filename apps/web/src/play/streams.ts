import type { LevelFile } from '@noshwick/simulation';
import { type BufferGeometry, Mesh, type MeshStandardMaterial, Uniform } from 'three';
import { createPaintedMaterial, createPath, type GroundShape, rgb } from './surfaces.ts';

export type Current = Extract<LevelFile['mechanics'][number], { type: 'current' }>;

/** Metres between the pieces of a bend. */
const BEND = 0.1;
/** Draws streams over everything painted on the ground. */
const AFTER_PATCHES = -480;
/** Metres in which a stream fades away at its sides. */
const FADING = 0.7;

/**
 * Clear, bright water with streaks that run along it, and arrows of small bubbles that point the way it goes. It needs
 * `travel`, the metres that it has run.
 */
const FLOW = `
    float along = vPatch.w > ${1e3}.0 ? run * dash : place.y + vPatch.w;
    float flow = along - travel;
    float across = abs(place.x) / vPatch.z;
    vec3 paint = mix(${rgb('#7cc9d6')}, ${rgb('#a4dfe2')}, smoothstep(0.3, 0.75, noise(vec2(place.x * 1.7, flow * 0.35))));
    paint = mix(paint, ${rgb('#e4f8f4')}, 0.6 * smoothstep(0.68, 0.9, noise(vec2(place.x * 3.4 + 9.0, flow * 0.55))) * clear(at, 0.4));
    // The tip of each arrow leads. Every one is made of round bubbles.
    float lane = place.x / 0.34;
    float row = (mod(flow, 4.0) - 2.0 + abs(place.x) * 0.8) / 0.34;
    vec2 cell = vec2(lane - floor(lane + 0.5), row);
    float bubble = 1.0 - smoothstep(0.3, 0.3 + fwidth(lane), length(cell));
    bubble *= step(abs(place.x), min(1.25, vPatch.z * 0.62));
    paint = mix(paint, ${rgb('#ffffff')}, 0.95 * bubble);
    cover = smoothstep(0.0, ${FADING}, inside) * max(0.72, bubble);
    rough = 0.45;`;

/** Draws the currents of a Level as part of its ground. */
export class Streams {
  readonly meshes: readonly Mesh<BufferGeometry, MeshStandardMaterial>[];
  readonly #travel = new Uniform(0);
  readonly #speed: number;

  constructor(mechanics: readonly LevelFile['mechanics'][number][], shape: GroundShape) {
    const currents = mechanics.filter((mechanic) => mechanic.type === 'current');
    this.#speed = currents[0]?.speed ?? 0;
    this.meshes = currents.flatMap(({ streams }) => streams).map(({ path, closed, corner, width }, index) => {
      const geometry = createPath({ points: path, corner, width: width + FADING, closed }, BEND);
      const dash = new Uniform(geometry.userData['dash'] as number);
      const mesh = new Mesh(geometry, createPaintedMaterial('stream', FLOW, shape, true, 0, { travel: this.#travel, dash }));
      mesh.receiveShadow = true;
      mesh.renderOrder = AFTER_PATCHES + index;
      return mesh;
    });
  }

  /** Shows the water after some seconds of play. */
  moveTo(seconds: number): void {
    this.#travel.value = seconds * this.#speed;
  }

  dispose(): void {
    for (const { geometry, material } of this.meshes) {
      geometry.dispose();
      material.dispose();
    }
  }
}
