import type { LevelFile, WavesState } from '@noshwick/simulation';
import { type BufferGeometry, Mesh, type MeshStandardMaterial, Uniform } from 'three';
import { createArea, createPaintedMaterial, type GroundShape, rgb, SEA_PAINT } from './surfaces.ts';

export type Waves = Extract<LevelFile['mechanics'][number], { type: 'waves' }>;

/** Metres that the sea goes on beyond the Level, to the north and on both sides. */
const BEYOND = 60;
/** Seconds in which sand that a wave has wet dries again. */
const DRYING = 9;
/** Draws the water over everything painted on the ground. */
const AFTER_PATCHES = -470;

/**
 * The sea and the wave that runs up from it: clear and thin at its front, with a line of foam, and deeper further out.
 * Sand that it has been over stays dark for a while. Before a wave breaks, its crest comes in from the horizon.
 */
const WATER = `
    float wander = 0.7 * noise(vec2(at.x * 0.3, time * 0.25)) + 0.25 * noise(vec2(at.x * 1.3, time * 0.6 + 7.0));
    float behind = front + 0.45 - wander - at.y;
    vec2 swim = at + vec2(0.3 * sin(time * 0.4), -time * 0.35);
${SEA_PAINT}
    paint = mix(paint, ${rgb('#c4ece2')}, 0.75 * (1.0 - smoothstep(0.0, 6.0, behind)));
    float lace = abs(noise(at * vec2(1.1, 1.6) + vec2(0.0, -time * 0.5)) - 0.5);
    float foam = max(1.0 - smoothstep(0.32, 0.55, behind), 0.75 * (1.0 - smoothstep(0.03, 0.1, lace)) * (1.0 - smoothstep(0.4, 3.4, behind)));
    // The crest of the wave that is about to break.
    float crested = at.y - swell + 0.5 * noise(vec2(at.x * 0.24, 3.0));
    foam = max(foam, step(0.001, rising) * rising * (1.0 - smoothstep(0.25, 0.9, abs(crested))) * step(0.0, behind));
    paint = mix(paint, paint * 0.86, rising * (1.0 - smoothstep(0.0, 2.6, abs(crested + 1.6))));
    paint = mix(paint, ${rgb('#fdfffb')}, 0.95 * foam);
    float isWater = smoothstep(0.0, 0.08, behind);
    float damp = 0.42 * dampness * smoothstep(0.0, 0.5, soaked + 0.4 - wander - at.y);
    paint = mix(${rgb('#a8895a')}, paint, isWater);
    cover = mix(damp, max(foam, mix(0.62, 1.0, smoothstep(0.0, 4.5, behind))), isWater);
    rough = mix(0.8, mix(0.4, 0.9, foam), isWater);`;

export function findWaves({ mechanics }: Pick<LevelFile, 'mechanics'>): Waves | null {
  return mechanics.find((mechanic) => mechanic.type === 'waves') ?? null;
}

/** Draws the sea of a beach and the waves that run up from it. */
export class Surf {
  readonly mesh: Mesh<BufferGeometry, MeshStandardMaterial> | null = null;
  readonly #still: boolean;
  readonly #north: number;
  readonly #shore: number;
  readonly #warning: number;
  readonly #values = { front: new Uniform(0), soaked: new Uniform(0), dampness: new Uniform(0), swell: new Uniform(0), rising: new Uniform(0), time: new Uniform(0) };

  /** `still` keeps the ripples where they are, for players who prefer less motion. The waves still come, because they move things. */
  constructor({ mechanics, layout: { width, depth } }: { readonly mechanics: LevelFile['mechanics']; readonly layout: Pick<LevelFile['layout'], 'width' | 'depth'> }, shape: GroundShape, still: boolean) {
    const its = findWaves({ mechanics });
    this.#still = still;
    this.#north = -depth / 2;
    this.#shore = this.#north + (its?.shore ?? 0);
    this.#warning = its?.warning ?? 1;
    this.#values.front.value = this.#shore;
    this.#values.soaked.value = this.#shore;
    if (!its) return;
    const long = its.reach + 2 + BEYOND;
    const area = createArea({ surface: 'sea', x: 0, z: this.#north - BEYOND + long / 2, width: width + 2 * BEYOND, depth: long, turn: 0 });
    this.mesh = new Mesh(area, createPaintedMaterial('surf', WATER, shape, true, 0, this.#values));
    this.mesh.receiveShadow = true;
    this.mesh.renderOrder = AFTER_PATCHES;
  }

  draw(waves: WavesState | null, seconds: number): void {
    if (!this.mesh || !waves) return;
    const { front, soaked, dampness, swell, rising, time } = this.#values;
    if (!this.#still) time.value += seconds;
    front.value = waves.front;
    if (waves.front >= soaked.value) {
      soaked.value = waves.front;
      dampness.value = 1;
    } else dampness.value = Math.max(0, dampness.value - seconds / DRYING);
    if (dampness.value === 0) soaked.value = waves.front;
    // It comes in from a little beyond the Level, and reaches the shore just as it breaks.
    const share = waves.coming > 0 ? 1 - waves.coming / this.#warning : 0;
    rising.value = waves.coming > 0 ? Math.min(1, share * 4) : 0;
    swell.value = this.#north - 4 + (this.#shore - this.#north + 4) * share;
  }

  dispose(): void {
    this.mesh?.geometry.dispose();
    this.mesh?.material.dispose();
  }
}
