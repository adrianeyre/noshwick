import type { BellState, LevelFile } from '@noshwick/simulation';
import { Color, Group, Mesh, MeshBasicMaterial, Uniform, Vector3 } from 'three';
import { findBell } from './crowds.ts';
import { createPath, NOISE } from './surfaces.ts';

/** Metres that a crowd takes up on each side of its middle, for each person abreast. */
const LANE = 0.95;
const MARGIN = 0.75;
/** Seconds in which the marks appear and disappear. */
const CHANGE = 0.25;
/** How strong the marks are while the bell rings and while the crowd is out, from 0 to 1. */
const RINGING = 0.95;
const OUT = 0.45;
/** Flashes per second during the warning, which is well below what could harm anyone. */
const FLASHES = 1.5;
const COLOUR = new Color('#ffc53d');

/** How strongly to mark the ways at a moment. `still` leaves out the flashes. */
export function markStrength(bell: BellState | null, still: boolean): number {
  if (!bell) return 0;
  if (bell.warning > 0) return still ? RINGING : RINGING * (0.72 + 0.28 * Math.cos(bell.warning * FLASHES * 2 * Math.PI));
  return bell.isOut ? OUT : 0;
}

/**
 * Marks the way that each crowd walks with arrows on the ground, from when the bell rings until everyone is back
 * inside. A player who can't hear the bell sees these.
 */
export class CrowdWays {
  readonly group = new Group();
  readonly #material: MeshBasicMaterial;
  readonly #strength = new Uniform(0);
  readonly #time = new Uniform(0);
  readonly #hole = new Uniform(new Vector3());
  readonly #still: boolean;

  constructor(level: Pick<LevelFile, 'mechanics'>, still: boolean) {
    this.#still = still;
    this.#material = new MeshBasicMaterial({ color: COLOUR, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
    this.#material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { strength: this.#strength, time: this.#time, hole: this.#hole });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 patchPlace;\nvarying vec4 vPatch;\nvarying vec2 vGround;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPatch = patchPlace;\nvGround = position.xz;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec4 vPatch;\nvarying vec2 vGround;\nuniform float strength;\nuniform float time;\nuniform vec3 hole;\n${NOISE}`)
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (distance(vGround, hole.xy) < hole.z) discard;')
        .replace(
          '#include <map_fragment>',
          `{
            float side = vPatch.z - abs(vPatch.x);
            // Arrows that point the way the crowd walks, and move along it.
            float arrow = fract((vPatch.y + abs(vPatch.x) * 0.7 - time * 1.8) / 1.5);
            float blur = fwidth(vPatch.y) / 1.5 + 0.0001;
            float mark = smoothstep(0.0, blur, arrow) * (1.0 - smoothstep(0.42, 0.42 + blur, arrow)) * smoothstep(0.2, 0.2 + fwidth(side), side);
            float border = line(side - 0.06, 0.12);
            float cover = max(max(mark * 0.8, border), 0.22);
            diffuseColor = vec4(mix(diffuse, vec3(1.0, 0.97, 0.86), border), cover * strength);
          }`,
        );
    };
    for (const { path, corner, abreast } of findBell(level)?.crowds ?? []) {
      const mesh = new Mesh(createPath({ points: path, corner, width: 2 * MARGIN + (abreast - 1) * LANE, closed: false }), this.#material);
      // Over the ground and everything painted on it, but below whatever stands there.
      mesh.renderOrder = -1;
      this.group.add(mesh);
    }
  }

  draw(bell: BellState | null, hole: { readonly x: number; readonly z: number; readonly radius: number }, seconds: number): void {
    const wanted = markStrength(bell, this.#still);
    const step = seconds / CHANGE;
    this.#strength.value += Math.max(-step, Math.min(step, wanted - this.#strength.value));
    if (!this.#still) this.#time.value += seconds;
    this.#hole.value.set(hole.x, hole.z, hole.radius);
    this.group.visible = this.#strength.value > 0.001;
  }

  dispose(): void {
    for (const each of this.group.children) (each as Mesh).geometry.dispose();
    this.#material.dispose();
  }
}
