import type { LevelFile, SimulationState, TideState } from '@noshwick/simulation';
import {
  BufferGeometry, DynamicDrawUsage, Float32BufferAttribute, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, type Material, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, Uniform, Vector2, Vector3, Vector4,
} from 'three';
import { COPING_PAINT, NOISE, SEA_PAINT } from './surfaces.ts';
import { poseBetween, smoothingShare } from './view.ts';

// The tide is shown so that nobody is surprised by it: arrows drift over the water the way that it runs, and before it
// turns, bright ones that point the other way appear between them.

type TideSettings = Extract<LevelFile['mechanics'][number], { type: 'tide' }>;
type Rectangle = TideSettings['water'][number];

/** Metres of stone along each bank. */
const COPING = 0.55;
/** Seconds in which arrows appear and fade. */
const FADE_SECONDS = 0.18;
/** Metres per second at which the arrows drift, as a share of the speed of the tide. A little slower looks calmer. */
const DRIFT = 0.9;
/** Pulses of the warning in a second. */
const PULSE = 1.4;
/** Metres of foam around whatever floats. */
const FOAM = 0.26;
/** How far something afloat lies below the surface, as a share of its height, and at most in metres. */
const DRAUGHT = 0.1;
const DEEPEST = 0.3;
const FLOAT_SECONDS = 0.25;

export function findTide({ mechanics }: Pick<LevelFile, 'mechanics'>): TideSettings | null {
  return mechanics.find((mechanic) => mechanic.type === 'tide') ?? null;
}

const linesOf = (values: readonly number[]) => [...new Set(values)].toSorted((a, b) => a - b);

/** A straight piece of bank, from one end to the other. */
export type Bank = readonly [fromX: number, fromZ: number, toX: number, toZ: number];

/**
 * The rectangles that cover some water without overlapping, as far as it lies in the Level, and the banks around it.
 * There is no bank where two stretches of water touch, nor at the edge of the Level, where the sea goes on.
 */
export function layOutWater(water: readonly Rectangle[], width: number, depth: number): { readonly sheets: readonly Rectangle[]; readonly banks: readonly Bank[] } {
  const [farX, farZ] = [width / 2, depth / 2];
  const pools = water.map((pool) => ({
    west: Math.max(-farX, pool.x - pool.width / 2),
    east: Math.min(farX, pool.x + pool.width / 2),
    north: Math.max(-farZ, pool.z - pool.depth / 2),
    south: Math.min(farZ, pool.z + pool.depth / 2),
  }));
  const across = linesOf(pools.flatMap(({ west, east }) => [west, east]));
  const along = linesOf(pools.flatMap(({ north, south }) => [north, south]));
  const isWet = (column: number, row: number): boolean => {
    if (column < 0 || row < 0 || column >= across.length - 1 || row >= along.length - 1) return false;
    const [x, z] = [(across[column]! + across[column + 1]!) / 2, (along[row]! + along[row + 1]!) / 2];
    return pools.some(({ west, east, north, south }) => x > west && x < east && z > north && z < south);
  };

  const sheets: Rectangle[] = [];
  const banks: Bank[] = [];
  // Joins what follows on from the piece before it, so that a long quay is one bank.
  const addBank = (bank: Bank) => {
    const last = banks.at(-1);
    if (last && last[2] === bank[0] && last[3] === bank[1]) banks[banks.length - 1] = [last[0], last[1], bank[2], bank[3]];
    else banks.push(bank);
  };
  for (let row = 0; row < along.length; row += 1) {
    const z = along[row]!;
    for (let column = 0; column < across.length - 1; column += 1) {
      const [west, east] = [across[column]!, across[column + 1]!];
      if (isWet(column, row)) sheets.push({ x: (west + east) / 2, z: (z + along[row + 1]!) / 2, width: east - west, depth: along[row + 1]! - z });
      if (isWet(column, row - 1) !== isWet(column, row) && Math.abs(z) < farZ) addBank([west, z, east, z]);
    }
  }
  for (let column = 0; column < across.length; column += 1) {
    const x = across[column]!;
    for (let row = 0; row < along.length - 1; row += 1) {
      if (isWet(column - 1, row) !== isWet(column, row) && Math.abs(x) < farX) addBank([x, along[row]!, x, along[row + 1]!]);
    }
  }
  return { sheets, banks };
}

/** How strongly to draw the arrows that show which way the tide runs, and those that show which way it will. */
export function arrowsOf({ strength, turning }: Pick<TideState, 'strength' | 'turning'>, time: number, still: boolean): { readonly now: number; readonly next: number } {
  // Before the first drag nothing moves yet, and the arrows show what is about to.
  if (turning === 0) return { now: 1, next: 0 };
  const pulse = still ? 1 : 0.72 + 0.28 * Math.cos(2 * Math.PI * PULSE * time);
  return { now: 0.45 * strength, next: pulse };
}

/** How each object floats: how deep, and how it rocks. It is only drawn, and nothing to physics. */
export class Floating {
  readonly #still: boolean;
  /** For each object, from 0 on the dock to 1 afloat, or -1 before the first frame. */
  readonly #sunk: Float32Array;
  #afloat: ReadonlySet<number> = new Set();
  #time = 0;

  constructor(count: number, still: boolean) {
    this.#still = still;
    this.#sunk = new Float32Array(count).fill(-1);
  }

  advance({ tide }: Pick<SimulationState, 'tide'>, seconds: number): void {
    this.#time += seconds;
    this.#afloat = new Set(tide?.afloat);
  }

  /** Metres to draw an object lower, and the radians that it leans along each axis of the ground. */
  of(index: number, height: number, seconds: number): { readonly down: number; readonly leanX: number; readonly leanZ: number } | null {
    const wanted = this.#afloat.has(index) ? 1 : 0;
    const last = this.#sunk[index]!;
    const share = last < 0 ? wanted : last + (wanted - last) * smoothingShare(seconds, FLOAT_SECONDS);
    this.#sunk[index] = share;
    if (share < 0.01) return null;
    const swell = this.#still ? 0 : share;
    const turn = this.#time * 1.7 + index * 2.4;
    // Something tall leans less, or its top would swing about.
    const lean = (swell * 0.045) / Math.max(1, height * 0.6);
    return {
      down: share * Math.min(DEEPEST, height * DRAUGHT) - swell * 0.035 * Math.sin(turn),
      leanX: lean * Math.sin(turn * 0.8 + 1),
      leanZ: lean * Math.cos(turn * 0.63),
    };
  }
}

const matrix = new Matrix4();
const position = new Vector3();
const rotation = new Quaternion();
const front = new Vector3();
const size = new Vector3();
const UPWARDS = new Vector3(0, 1, 0);

/** Draws the water of a Level with a tide, its banks, and foam around whatever floats. */
export class TideWater {
  readonly group = new Group();
  readonly #still: boolean;
  readonly #speed: number;
  readonly #hole = new Uniform(new Vector3());
  readonly #edge = new Uniform(new Vector2());
  readonly #time = new Uniform(0);
  /** The way that the tide runs, and how strongly the arrows for now and for next are drawn. */
  readonly #flow = new Uniform(new Vector4(1, 0, 1, 0));
  /** Metres that the arrows have drifted. */
  readonly #drift = new Uniform(new Vector2());
  readonly #foam: InstancedMesh | null = null;
  readonly #sizes = new InstancedBufferAttribute(new Float32Array(4), 4);
  readonly #meshes: Mesh[] = [];

  /** `still` leaves the water and its arrows where they are, for players who prefer less motion. The arrows still turn round. */
  constructor({ mechanics, layout }: Pick<LevelFile, 'mechanics' | 'layout'>, { objects }: Pick<SimulationState, 'objects'>, still: boolean) {
    this.#still = still;
    const its = findTide({ mechanics });
    this.#speed = its?.speed ?? 0;
    if (!its) return;
    this.#edge.value.set(layout.width / 2, layout.depth / 2);
    const { sheets, banks } = layOutWater(its.water, layout.width, layout.depth);
    const count = objects.filter(({ spec }) => !spec.pickup).length;
    this.#sizes = new InstancedBufferAttribute(new Float32Array(count * 4), 4).setUsage(DynamicDrawUsage);
    this.#foam = new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2).setAttribute('sides', this.#sizes), this.#createFoam(), count);
    this.#foam.instanceMatrix.setUsage(DynamicDrawUsage);
    this.#foam.frustumCulled = false;
    this.#foam.count = 0;
    this.#meshes = [new Mesh(createFlat(banks.map(widen)), this.#createCoping()), new Mesh(createFlat(sheets), this.#createWater(banks)), this.#foam];
    this.#meshes.forEach((mesh, index) => {
      // Over the ground and what is painted on it, and below every mark.
      mesh.renderOrder = index - 20;
      mesh.receiveShadow = index < 2;
      this.group.add(mesh);
    });
  }

  draw({ tide, objects }: Pick<SimulationState, 'tide' | 'objects'>, hole: { readonly x: number; readonly z: number; readonly radius: number }, between: number, seconds: number): void {
    if (!tide || !this.#foam) return;
    if (!this.#still) {
      this.#time.value += seconds;
      const metres = tide.strength * this.#speed * DRIFT * seconds;
      this.#drift.value.x += tide.x * metres;
      this.#drift.value.y += tide.z * metres;
    }
    this.#hole.value.set(hole.x, hole.z, hole.radius);
    const wanted = arrowsOf(tide, this.#time.value, this.#still);
    const share = seconds > 0 ? smoothingShare(seconds, FADE_SECONDS) : 1;
    const flow = this.#flow.value;
    // While it still runs, what comes next is the other way. In still water, it is already the way that is given.
    const sign = tide.strength > 0 || tide.turning === 0 ? 1 : -1;
    flow.set(tide.x * sign, tide.z * sign, flow.z + (wanted.now - flow.z) * share, flow.w + (wanted.next - flow.w) * share);

    let count = 0;
    for (const index of tide.afloat) {
      const object = objects[index]!;
      if (object.spec.pickup) continue;
      poseBetween(object.previous, object, between, position, rotation);
      const { size: [width, , depth], shape } = object.spec;
      front.set(0, 0, 1).applyQuaternion(rotation);
      rotation.setFromAxisAngle(UPWARDS, Math.atan2(front.x, front.z));
      const [wide, long] = [width + 2 * FOAM, depth + 2 * FOAM];
      this.#foam.setMatrixAt(count, matrix.compose(position.setY(0), rotation, size.set(wide, 1, long)));
      this.#sizes.setXYZW(count, wide / 2, long / 2, shape === 'box' ? Math.min(width, depth) * 0.3 + FOAM : wide / 2, index);
      count += 1;
    }
    this.#foam.count = count;
    this.#foam.instanceMatrix.needsUpdate = true;
    this.#sizes.needsUpdate = true;
  }

  dispose(): void {
    for (const mesh of this.#meshes) {
      mesh.geometry.dispose();
      (mesh.material as Material).dispose();
    }
    this.#foam?.dispose();
  }

  #createWater(banks: readonly Bank[]): MeshStandardMaterial {
    // An empty list can't be declared, so there is always one, and one that is far away has no foam.
    const all = banks.length > 0 ? banks : [[1e4, 1e4, 1e4 + 1, 1e4] as const];
    const uniforms = {
      hole: this.#hole, edge: this.#edge, time: this.#time, flow: this.#flow, drift: this.#drift,
      banks: new Uniform(all.map((bank) => new Vector4(...bank))),
    };
    return this.#createPainted(
      `tide ${all.length}`,
      0.42,
      uniforms,
      `uniform vec2 edge;\nuniform float time;\nuniform vec4 flow;\nuniform vec2 drift;\nuniform vec4 banks[${all.length}];
      /** Arrowheads that stand in rows across the way that they point. */
      float arrows(vec2 at, vec2 way) {
        vec2 place = vec2(dot(at, vec2(-way.y, way.x)), dot(at, way)) / vec2(3.4, 4.6);
        place.y += 0.5 * mod(floor(place.x), 2.0);
        vec2 off = (fract(place) - 0.5) * vec2(3.4, 4.6);
        float head = off.y + abs(off.x) * 0.75;
        // Measured on the ground, because the pattern jumps where it repeats.
        float blur = 0.75 * (fwidth(at.x) + fwidth(at.y)) + 0.001;
        float ends = 1.0 - smoothstep(0.72, 0.72 + blur, abs(off.x));
        return ends * smoothstep(0.0, blur, head - 0.05) * (1.0 - smoothstep(0.42, 0.42 + blur, head));
      }`,
      `vec2 swim = at - drift;
      ${SEA_PAINT}
      // The nearest bank, which has foam along it and lies in shade beneath the quay to its north.
      float away = 100.0;
      float under = 100.0;
      for (int i = 0; i < ${all.length}; i += 1) {
        vec2 along = banks[i].zw - banks[i].xy;
        float share = clamp(dot(at - banks[i].xy, along) / dot(along, along), 0.0, 1.0);
        vec2 off = at - banks[i].xy - along * share;
        away = min(away, length(off));
        if (abs(along.y) < 0.001 && off.y > 0.0 && abs(off.x) < 0.001) under = min(under, off.y);
      }
      paint *= 1.0 - 0.42 * (1.0 - smoothstep(0.15, 0.95, under));
      float lap = 0.16 + 0.12 * noise(at * 1.7 + time * 0.35) + 0.05 * sin(time * 1.6 + at.x * 0.5 + at.y * 0.5);
      paint = mix(paint, vec3(0.93, 0.98, 0.97), 0.75 * (1.0 - smoothstep(lap, lap + 0.09, away)));
      // It swirls around the hole.
      vec2 round = at - hole.xy;
      float rim = length(round) - hole.z;
      float swirl = noise(vec2(atan(round.y, round.x) * 3.0 + rim * 1.6 - time * 1.8, rim * 2.4));
      paint = mix(paint, vec3(0.93, 0.98, 0.97), 0.8 * (1.0 - smoothstep(0.1, 0.34 + 0.4 * swirl, rim)));
      // Clear of the banks, where half an arrow would look like a mistake.
      float open = smoothstep(0.7, 1.3, away);
      paint = mix(paint, vec3(0.86, 0.97, 0.98), 0.5 * flow.z * open * arrows(swim, flow.xy));
      paint = mix(paint, vec3(1.0, 0.68, 0.12), 0.95 * flow.w * open * arrows(swim + vec2(-flow.y, flow.x) * 1.7, -flow.xy));
      vec2 past = abs(at) - edge;
      paint *= max(past.x, past.y) > 0.0 ? 0.62 : 1.0;`,
    );
  }

  #createCoping(): MeshStandardMaterial {
    return this.#createPainted('coping', 1, { hole: this.#hole }, '', `float along = vAlong;\n${COPING_PAINT}`);
  }

  /** Something painted flat on the ground, with a gap where the hole is. `painting` sets `paint` for the spot `at`. */
  #createPainted(name: string, roughness: number, uniforms: Record<string, Uniform<unknown>>, declarations: string, painting: string): MeshStandardMaterial {
    const material = new MeshStandardMaterial({ roughness, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -6 });
    material.customProgramCacheKey = () => name;
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float along;\nvarying float vAlong;\nvarying vec2 vGround;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGround = (modelMatrix * vec4(position, 1.0)).xz;\nvAlong = along;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying float vAlong;\nvarying vec2 vGround;\nuniform vec3 hole;\n${NOISE}\n${declarations}`)
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (distance(vGround, hole.xy) < hole.z) discard;')
        .replace('#include <map_fragment>', `{\nvec2 at = vGround;\n${painting}\ndiffuseColor = vec4(paint, 1.0);\n}`);
    };
    return material;
  }

  #createFoam(): MeshBasicMaterial {
    const material = new MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { hole: this.#hole, time: this.#time });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 sides;\nvarying vec4 vSides;\nvarying vec2 vPlace;\nvarying vec2 vGround;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSides = sides;\nvPlace = position.xz * 2.0 * sides.xy;\nvGround = (instanceMatrix * vec4(position, 1.0)).xz;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec4 vSides;\nvarying vec2 vPlace;\nvarying vec2 vGround;\nuniform vec3 hole;\nuniform float time;\n${NOISE}`)
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (distance(vGround, hole.xy) < hole.z) discard;')
        .replace(
          '#include <map_fragment>',
          `{
            // Metres from the outer edge of a rectangle with round corners.
            vec2 past = abs(vPlace) - vSides.xy + vSides.z;
            float inside = vSides.z - length(max(past, 0.0)) - min(max(past.x, past.y), 0.0);
            float lap = ${(FOAM * 0.45).toFixed(3)} + ${(FOAM * 0.5).toFixed(3)} * (noise(vPlace * 2.6 + vSides.w * 3.1 + time * 0.5) - 0.5) + 0.03 * sin(time * 1.7 + vSides.w * 2.4);
            float foam = smoothstep(lap - 0.05, lap + 0.03, inside);
            diffuseColor = vec4(0.93, 0.98, 0.97, 0.6 * foam);
          }`,
        );
    };
    return material;
  }
}

/** The strip of stone along a bank, which reaches round its corners. The water is drawn over the half that lies in it. */
function widen([fromX, fromZ, toX, toZ]: Bank): Rectangle {
  return { x: (fromX + toX) / 2, z: (fromZ + toZ) / 2, width: Math.abs(toX - fromX) + 2 * COPING, depth: Math.abs(toZ - fromZ) + 2 * COPING };
}

/** Flat rectangles that face up. Each knows how far along its longer side a point is. */
function createFlat(rectangles: readonly Rectangle[]): BufferGeometry {
  const geometry = new BufferGeometry();
  const spots = rectangles.flatMap(({ x, z, width, depth }) => [[-1, -1], [-1, 1], [1, -1], [1, 1]].flatMap(([across, along]) => [x + (across! * width) / 2, 0, z + (along! * depth) / 2]));
  geometry.setAttribute('position', new Float32BufferAttribute(spots, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(spots.map((_, index) => (index % 3 === 1 ? 1 : 0)), 3));
  const along = rectangles.flatMap(({ x, z, width, depth }) => (width > depth ? [x - width / 2, x - width / 2, x + width / 2, x + width / 2] : [z - depth / 2, z + depth / 2, z - depth / 2, z + depth / 2]));
  geometry.setAttribute('along', new Float32BufferAttribute(along, 1));
  geometry.setIndex(rectangles.flatMap((_, index) => [0, 1, 2, 2, 1, 3].map((corner) => index * 4 + corner)));
  return geometry;
}
