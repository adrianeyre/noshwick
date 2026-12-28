import { NOZZLE, type LevelFile, type SimulationState, type Sprinkler } from '@noshwick/simulation';
import {
  DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, type Material, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, SphereGeometry, Uniform, Vector3,
} from 'three';
import { NOISE } from './surfaces.ts';
import { poseBetween, viewScale } from './view.ts';

// Water is shown so that its pattern can be learnt without being told: the grass is darker wherever a sprinkler ever
// reaches, a brighter strip runs along the ground the way that each jet pushes, and drops fly over it.

type SprinklerSettings = Extract<LevelFile['mechanics'][number], { type: 'sprinkler' }>;

/** Drops in each jet for every metre of its reach, and the most that one has. */
const DROPS_PER_METRE = 6;
const MOST_DROPS = 72;
/** Drops that hop about a sprinkler while it gurgles. */
const GURGLES = 7;
/** Metres per second at which drops fly along the ground. */
const FLIGHT = 9;
/** Metres above the ground at which water leaves a sprinkler, as a share of its height. */
const NOZZLE_HEIGHT = 0.8;
/** How high a jet arches, as a share of its length. */
const ARCH = 0.13;

/** The settings of every kind that sprays water in a Level. */
export function findSprinklers({ mechanics }: Pick<LevelFile, 'mechanics'>): ReadonlyMap<string, SprinklerSettings> {
  return new Map(mechanics.flatMap((mechanic) => (mechanic.type === 'sprinkler' ? mechanic.kinds.map((kind) => [kind, mechanic] as const) : [])));
}

/** Where a drop is on its way: how far along its jet and how high, both in metres. `life` goes from 0 to 1. */
export function dropAt(life: number, length: number, nozzle: number): { readonly along: number; readonly up: number } {
  return { along: life * length, up: nozzle * (1 - life) + 4 * ARCH * length * life * (1 - life) };
}

/** A number from 0 to 1 that looks random and is always the same for the same drop. */
const scatter = (index: number) => {
  const value = Math.sin(index * 127.1 + 311.7) * 43_758.5453;
  return value - Math.floor(value);
};

const matrix = new Matrix4();
const position = new Vector3();
const rotation = new Quaternion();
const front = new Vector3();
const flight = new Vector3();
const size = new Vector3();
const UPRIGHT = new Quaternion();
const AHEAD = new Vector3(0, 0, 1);

function createChanging(values: number, instances: number): InstancedBufferAttribute {
  return new InstancedBufferAttribute(new Float32Array(instances * values), values).setUsage(DynamicDrawUsage);
}

/** Draws the water of every sprinkler in a Level. */
export class WaterJets {
  readonly group = new Group();
  readonly #settings: ReadonlyMap<string, SprinklerSettings>;
  readonly #still: boolean;
  readonly #ground: InstancedMesh | null = null;
  readonly #strips: InstancedMesh | null = null;
  readonly #drops: InstancedMesh | null = null;
  /** For the ground: the way it faces in radians, half of what it covers in radians, its reach, and how many jets it has. */
  readonly #covers = createChanging(4, 1);
  /** For each strip: its length, how much it widens, how strong it is, and its own number. */
  readonly #flows = createChanging(4, 1);
  readonly #time = new Uniform(0);
  readonly #hole = new Uniform(new Vector3());

  /** `still` leaves the drops hanging in the air, for players who prefer less motion. */
  constructor(level: Pick<LevelFile, 'mechanics'>, { objects }: Pick<SimulationState, 'objects'>, still: boolean) {
    this.#still = still;
    this.#settings = findSprinklers(level);
    const all = objects.flatMap(({ spec }) => (spec.pickup ? [] : (this.#settings.get(spec.kind) ?? [])));
    if (all.length === 0) return;
    const jets = all.reduce((sum, its) => sum + its.jets, 0);
    const drops = all.reduce((sum, its) => sum + Math.max(GURGLES, its.jets * dropsFor(its.reach)), 0);

    this.#covers = createChanging(4, all.length);
    this.#flows = createChanging(4, jets);
    this.#ground = new InstancedMesh(createSquare().setAttribute('cover', this.#covers), this.#createGroundMaterial(), all.length);
    this.#strips = new InstancedMesh(createSquare().setAttribute('flow', this.#flows), this.#createStripMaterial(), jets);
    this.#drops = new InstancedMesh(new SphereGeometry(0.5, 10, 8), createDropMaterial(), drops);
    // Over the ground and everything painted on it, but below whatever stands there.
    this.#ground.renderOrder = -3;
    this.#strips.renderOrder = -2;
    this.#drops.renderOrder = 4;
    for (const mesh of [this.#ground, this.#strips, this.#drops]) {
      mesh.instanceMatrix.setUsage(DynamicDrawUsage);
      mesh.frustumCulled = false;
      mesh.count = 0;
      this.group.add(mesh);
    }
  }

  draw({ sprinklers, objects }: Pick<SimulationState, 'sprinklers' | 'objects'>, hole: { readonly x: number; readonly z: number; readonly radius: number }, between: number, seconds: number): void {
    const [ground, strips, drops] = [this.#ground, this.#strips, this.#drops];
    if (!ground || !strips || !drops) return;
    if (!this.#still) this.#time.value += seconds;
    this.#hole.value.set(hole.x, hole.z, hole.radius);
    // Drops grow a little as the camera moves back, or they would be too fine to see.
    const wide = 0.2 * Math.sqrt(viewScale(hole.radius));
    let [covers, flows, count] = [0, 0, 0];
    for (const one of sprinklers) {
      const object = objects[one.object]!;
      const its = this.#settings.get(object.spec.kind)!;
      poseBetween(object.previous, object, between, position, rotation);
      const { x, y, z } = position;
      const nozzle = y + object.spec.size[1] * (NOZZLE_HEIGHT - 0.5);

      front.copy(AHEAD).applyQuaternion(rotation);
      const half = ((its.sweep + its.spread) * Math.PI) / 360;
      const across = 2 * (its.reach + 1);
      ground.setMatrixAt(covers, matrix.compose(position.set(x, 0, z), UPRIGHT, size.set(across, 1, across)));
      this.#covers.setXYZW(covers, Math.atan2(front.x, front.z), half, its.reach, its.jets);
      covers += 1;

      for (const [number, jet] of one.jets.entries()) {
        rotation.setFromUnitVectors(AHEAD, front.set(jet.x, 0, jet.z));
        // Straight back, the turn has no axis of its own.
        if (jet.z < -0.9999) rotation.set(0, 1, 0, 0);
        const strength = Math.min(1, jet.length / its.reach);
        const widest = 2 * (NOZZLE + jet.length * one.widening);
        strips.setMatrixAt(flows, matrix.compose(position.set(x + (jet.x * jet.length) / 2, 0, z + (jet.z * jet.length) / 2), rotation, size.set(widest, 1, jet.length)));
        this.#flows.setXYZW(flows, jet.length, one.widening, strength, one.object + number * 0.4);
        flows += 1;
        count = this.#drawDrops(drops, count, one, jet, { x, z, nozzle, wide, reach: its.reach, own: one.object * 97 + number * 1009 });
      }
      if (one.gurgling > 0) count = this.#drawGurgle(drops, count, one, { x, z, top: y + object.spec.size[1] * 0.42, wide });
    }
    ground.count = covers;
    strips.count = flows;
    drops.count = count;
    for (const attribute of [ground.instanceMatrix, strips.instanceMatrix, drops.instanceMatrix, this.#covers, this.#flows]) attribute.needsUpdate = true;
  }

  dispose(): void {
    for (const mesh of [this.#ground, this.#strips, this.#drops]) {
      if (!mesh) continue;
      mesh.geometry.dispose();
      (mesh.material as Material).dispose();
      mesh.dispose();
    }
  }

  #drawDrops(
    drops: InstancedMesh, first: number, { widening }: Sprinkler, jet: Sprinkler['jets'][number],
    { x, z, nozzle, wide, reach, own }: { readonly x: number; readonly z: number; readonly nozzle: number; readonly wide: number; readonly reach: number; readonly own: number },
  ): number {
    const many = dropsFor(reach);
    const pace = FLIGHT / reach;
    for (let index = 0; index < many; index += 1) {
      const luck = scatter(own + index);
      const life = (this.#time.value * pace * (0.92 + 0.16 * luck) + index / many + luck * 0.05) % 1;
      const { along, up } = dropAt(life, jet.length, nozzle);
      const side = (scatter(own + index + 0.5) * 2 - 1) * (NOZZLE * 0.5 + along * widening * 0.9);
      const lift = (scatter(own + index + 0.25) - 0.5) * 0.35 * Math.min(1, along * 0.4);
      position.set(x + jet.x * along + jet.z * side, Math.max(0.06, up + lift), z + jet.z * along - jet.x * side);
      // Stretched along its flight, as a falling drop looks.
      const climb = (ARCH * 4 * jet.length * (1 - 2 * life) - nozzle) / jet.length;
      rotation.setFromUnitVectors(AHEAD, flight.set(jet.x, climb, jet.z).normalize());
      const width = wide * (0.55 + 0.75 * scatter(own + index + 0.75)) * Math.min(1, 0.45 + life);
      drops.setMatrixAt(first + index, matrix.compose(position, rotation, size.set(width, width, width * 2.1)));
    }
    return first + many;
  }

  /** Drops that spill over the sprinkler, more and more until the water comes. */
  #drawGurgle(drops: InstancedMesh, first: number, { object, gurgling }: Sprinkler, { x, z, top, wide }: { readonly x: number; readonly z: number; readonly top: number; readonly wide: number }): number {
    for (let index = 0; index < GURGLES; index += 1) {
      const luck = scatter(object * 31 + index);
      const life = (this.#time.value * 2.2 + luck) % 1;
      const angle = luck * 40 + index;
      const away = life * (0.5 + 0.5 * luck);
      position.set(x + Math.sin(angle) * away, top + 3.4 * life * (1 - life) * (1.4 - Math.min(1, gurgling)) - life * 0.5, z + Math.cos(angle) * away);
      drops.setMatrixAt(first + index, matrix.compose(position, UPRIGHT, size.setScalar(wide * (0.8 + 0.5 * luck))));
    }
    return first + GURGLES;
  }

  #createGroundMaterial(): MeshBasicMaterial {
    const material = createPaint();
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { hole: this.#hole });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 cover;\nvarying vec4 vCover;\nvarying vec2 vPlace;\nvarying vec2 vGround;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCover = cover;\nvPlace = position.xz * length(instanceMatrix[0].xyz);\nvGround = (instanceMatrix * vec4(position, 1.0)).xz;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec4 vCover;\nvarying vec2 vPlace;\nvarying vec2 vGround;\nuniform vec3 hole;\n${NOISE}`)
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (distance(vGround, hole.xy) < hole.z) discard;')
        .replace(
          '#include <map_fragment>',
          `{
            float away = length(vPlace);
            // The angle from the nearest jet, as each covers its own share of the circle.
            float apart = 6.28318 / vCover.w;
            float turn = atan(vPlace.x, vPlace.y) - vCover.x;
            turn = abs(mod(turn + apart * 0.5, apart) - apart * 0.5);
            float side = vCover.y >= apart * 0.5 ? 100.0 : (vCover.y - turn) * away + ${NOZZLE.toFixed(2)};
            // A soft edge that wanders a little, as a wet patch has.
            float inside = min(side, vCover.z - away) + 0.35 * (noise(vGround * 1.6) - 0.5);
            float wet = smoothstep(0.0, 0.25, inside);
            float rim = wet * (1.0 - smoothstep(0.25, 0.75, inside));
            diffuseColor = vec4(mix(vec3(0.03, 0.17, 0.22), vec3(0.32, 0.72, 0.86), rim), wet * mix(0.2, 0.42, rim));
          }`,
        );
    };
    return material;
  }

  #createStripMaterial(): MeshBasicMaterial {
    const material = createPaint();
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { hole: this.#hole, time: this.#time });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 flow;\nvarying vec4 vFlow;\nvarying vec2 vPlace;\nvarying vec2 vGround;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vFlow = flow;
          vPlace = vec2(position.x * length(instanceMatrix[0].xyz), (position.z + 0.5) * flow.x);
          vGround = (instanceMatrix * vec4(position, 1.0)).xz;`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec4 vFlow;\nvarying vec2 vPlace;\nvarying vec2 vGround;\nuniform vec3 hole;\nuniform float time;\n${NOISE}`)
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (distance(vGround, hole.xy) < hole.z) discard;')
        .replace(
          '#include <map_fragment>',
          `{
            float across = vPlace.x / (${NOZZLE.toFixed(2)} + vPlace.y * vFlow.y);
            float inside = 1.0 - abs(across);
            float edge = smoothstep(0.0, 0.18, inside) * smoothstep(0.0, 0.5, vFlow.x - vPlace.y);
            // Ripples like arrowheads, which run outwards with the water.
            float run = (vPlace.y - abs(across) * 0.55 - time * 5.0) / 1.7 + vFlow.w + 0.12 * noise(vGround * 2.0);
            float ripple = smoothstep(0.5, 0.62, fract(run)) * (1.0 - smoothstep(0.86, 0.98, fract(run)));
            vec3 paint = mix(vec3(0.24, 0.62, 0.86), vec3(0.93, 0.98, 1.0), ripple);
            diffuseColor = vec4(paint, edge * mix(0.42, 0.78, ripple));
          }`,
        );
    };
    return material;
  }
}

/** A square of one metre that lies on the ground. */
const createSquare = () => new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

const dropsFor = (reach: number) => Math.min(MOST_DROPS, Math.ceil(reach * DROPS_PER_METRE));

/** Something painted on the ground. */
function createPaint(): MeshBasicMaterial {
  return new MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
}

function createDropMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({ color: '#cdeefb', emissive: '#4fa8d8', emissiveIntensity: 0.28, roughness: 0.12, transparent: true, opacity: 0.86 });
}
