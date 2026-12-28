import type { CraneState, LevelFile, Vec3 } from '@noshwick/simulation';
import type { Detail } from '@noshwick/models';
import { CRANE_PARTS } from '@noshwick/levels/worlds';
import {
  CylinderGeometry, DynamicDrawUsage, Group, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Uniform, Vector3, type WebGLProgramParametersWithUniforms,
} from 'three';
import type { LoadedModel } from '../models/load.ts';
import { chooseDetail, distanceTo, pixelsPerMetre } from './detail.ts';
import { addFading, DetailLayers, shareGeometry } from './layers.ts';
import type { Frame } from './objects.ts';
import { hidesHole, holeBetween, smoothingShare } from './view.ts';

type Part = (typeof CRANE_PARTS)[number];

/** Where the lowest point of each part is, and how far its middle is along the jib from the tower, in metres. The models are made to fit. */
const HEIGHTS: Readonly<Record<Exclude<Part, 'crane hook'>, number>> = { 'crane tower': 0, 'crane jib': 11.6, 'crane trolley': 12.7 };
const JIB_MIDDLE = 12;
/** Where the ropes leave the trolley, and how far apart they are, in metres. */
const TROLLEY_FOOT = 12.75;
const ROPES_APART = 0.17;
/** How far the ropes and slings reach into the hook's block, whose hook is lowest. */
const BLOCK = 0.95;
const ROPE_WIDTH = 0.035;
/** Two ropes, and a sling to each corner of a load. */
const ROPES = 6;
/** The most metres between the hook and a load that hangs from it. */
const HANGING = 0.85;
/** How far in from its edges a load is held, as a share of its size. */
const HELD_AT = 0.4;
/** How solid the crane is when it hides the hole. */
const FADED = 0.2;
const FADE_SECONDS = 0.15;
/** Shares of the way to the ground: whatever is nearer to the camera than the first is left out, and beyond the second it is solid. */
const TOO_NEAR = [0.42, 0.6] as const;

const matrix = new Matrix4();
const position = new Vector3();
const rotation = new Quaternion();
const from = new Vector3();
const to = new Vector3();
const along = new Vector3();
const scale = new Vector3();
const UP = new Vector3(0, 1, 0);
const SIZE = new Vector3(1, 1, 1);

interface Batch {
  readonly layers: DetailLayers;
  readonly size: Vec3;
}

/** The way that a jib points from its tower, in radians about the vertical. Its model points along x. */
export function jibTurn({ x, z }: Pick<CraneState, 'x' | 'z'>, trolley: CraneState['trolley']): number {
  return Math.atan2(z - trolley.z, trolley.x - x);
}

/**
 * Draws the cranes that bring loads: the tower, the jib that turns on it, the trolley and the hook on its ropes. The
 * loads themselves are objects. Whatever comes too near the camera or hides the hole fades.
 */
export class Cranes {
  readonly group = new Group();
  readonly parts: readonly string[];
  readonly #count: number;
  readonly #batches = new Map<string, Batch>();
  readonly #ropes: InstancedMesh;
  readonly #solidity: Float32Array;
  readonly #ground = new Uniform(1);

  constructor({ mechanics }: Pick<LevelFile, 'mechanics'>) {
    this.#count = mechanics.filter(({ type }) => type === 'crane').length;
    this.parts = this.#count > 0 ? CRANE_PARTS : [];
    this.#solidity = new Float32Array(this.#count).fill(1);
    const material = new MeshStandardMaterial({ color: '#2b2735', roughness: 0.6 });
    material.onBeforeCompile = (shader) => this.#addNearness(shader);
    this.#ropes = new InstancedMesh(new CylinderGeometry(ROPE_WIDTH, ROPE_WIDTH, 1, 6), material, Math.max(1, this.#count * ROPES));
    this.#ropes.instanceMatrix.setUsage(DynamicDrawUsage);
    this.#ropes.castShadow = true;
    this.#ropes.frustumCulled = false;
    this.#ropes.count = 0;
    if (this.#count > 0) this.group.add(this.#ropes);
  }

  /** Draws a part once any of its models is ready. */
  show(part: string, detail: Detail, model: LoadedModel): void {
    const batch = this.#batches.get(part) ?? { layers: new DetailLayers(this.group, this.#count), size: model.size };
    this.#batches.set(part, batch);
    if (batch.layers.has(detail)) return;
    const material = model.material.clone();
    material.onBeforeCompile = (shader) => {
      addFading(shader);
      this.#addNearness(shader);
    };
    material.customProgramCacheKey = () => 'crane';
    batch.layers.add(detail, shareGeometry(model), material);
  }

  draw({ state, between, eye, height, quality, elapsed }: Frame): void {
    if (this.#count === 0) return;
    const { cranes, hole, previousHole, objects } = state;
    const drawn = holeBetween(previousHole, hole, between);
    this.#ground.value = Math.hypot(eye[0] - drawn.x, eye[1], eye[2] - drawn.z);
    const share = smoothingShare(elapsed, FADE_SECONDS);
    for (const { layers } of this.#batches.values()) layers.begin(elapsed);
    let ropes = 0;
    const mix = (before: number, now: number) => before + (now - before) * between;

    cranes.forEach((crane, index) => {
      const trolley = { x: mix(crane.previous.trolley.x, crane.trolley.x), z: mix(crane.previous.trolley.z, crane.trolley.z) };
      const hook = crane.hook.map((value, axis) => mix(crane.previous.hook[axis]!, value)) as unknown as Vec3;
      rotation.setFromAxisAngle(UP, jibTurn(crane, trolley));
      const turned = rotation.toArray();
      const jib = along.set(JIB_MIDDLE, 0, 0).applyQuaternion(rotation);
      const places: Readonly<Record<Part, readonly [x: number, bottom: number, z: number]>> = {
        'crane tower': [crane.x, HEIGHTS['crane tower'], crane.z],
        'crane jib': [crane.x + jib.x, HEIGHTS['crane jib'], crane.z + jib.z],
        'crane trolley': [trolley.x, HEIGHTS['crane trolley'], trolley.z],
        'crane hook': hook,
      };

      const isInTheWay = (['crane tower', 'crane jib'] as const).some((part) => {
        const size = this.#batches.get(part)?.size;
        if (!size) return false;
        const [x, bottom, z] = places[part];
        return hidesHole({ phase: 'standing', position: [x, bottom + size[1] / 2, z], rotation: part === 'crane tower' ? [0, 0, 0, 1] : turned, spec: { size } }, eye, drawn);
      });
      this.#solidity[index]! += ((isInTheWay ? FADED : 1) - this.#solidity[index]!) * share;

      for (const [part, { layers, size }] of this.#batches) {
        const [x, bottom, z] = places[part as Part];
        position.set(x, bottom + size[1] / 2, z);
        if (part === 'crane tower') rotation.identity();
        else rotation.set(...turned);
        const pixels = pixelsPerMetre(distanceTo(eye, x, position.y, z, size), height);
        layers.place(index, matrix.compose(position, rotation, SIZE), chooseDetail(pixels, layers.detailOf(index), quality), this.#solidity[index]);
      }

      const rope = () => {
        const length = along.copy(to).sub(from).length();
        rotation.setFromUnitVectors(UP, along.divideScalar(length));
        this.#ropes.setMatrixAt(ropes, matrix.compose(position.copy(from).add(to).multiplyScalar(0.5), rotation, scale.set(1, length, 1)));
        ropes += 1;
      };
      for (const side of [-ROPES_APART, ROPES_APART]) {
        rotation.set(...turned);
        const offset = along.set(side, 0, 0).applyQuaternion(rotation);
        from.set(trolley.x + offset.x, TROLLEY_FOOT, trolley.z + offset.z);
        to.set(hook[0] + offset.x, hook[1] + BLOCK, hook[2] + offset.z);
        rope();
      }
      const load = crane.load === null ? undefined : objects[crane.load];
      if (!load || load.isHidden) return;
      const { position: at, previous, spec: { size: [width, tall, depth] } } = load;
      const [x, y, z] = at.map((value, axis) => mix(previous.position[axis]!, value)) as unknown as Vec3;
      if (hook[1] - (y + tall / 2) > HANGING) return;
      for (const [across, over] of [[-1, -1], [-1, 1], [1, -1], [1, 1]] as const) {
        rotation.set(...load.rotation);
        const corner = along.set(across * width * HELD_AT, tall / 2, over * depth * HELD_AT).applyQuaternion(rotation);
        from.set(hook[0], hook[1] + 0.1, hook[2]);
        to.set(x + corner.x, y + corner.y, z + corner.z);
        rope();
      }
    });

    for (const { layers } of this.#batches.values()) layers.end();
    this.#ropes.count = ropes;
    this.#ropes.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    for (const { layers } of this.#batches.values()) layers.dispose();
    this.#ropes.geometry.dispose();
    (this.#ropes.material as MeshStandardMaterial).dispose();
    this.#ropes.dispose();
  }

  /** Leaves out what is so near to the camera that it would fill the screen, in the same scattered pattern as the fading. */
  #addNearness(shader: WebGLProgramParametersWithUniforms): void {
    shader.uniforms['ground'] = this.#ground;
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float ground;').replace(
      '#include <clipping_planes_fragment>',
      `#include <clipping_planes_fragment>
      float scattered = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      if (scattered >= smoothstep(${TOO_NEAR[0]}, ${TOO_NEAR[1]}, length(vViewPosition) / ground)) discard;`,
    );
  }
}
