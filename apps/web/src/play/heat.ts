import type { HeatedObject, LevelFile, SimulationState } from '@noshwick/simulation';
import {
  DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshBasicMaterial, PlaneGeometry, Quaternion, Uniform, Vector3, type WebGLProgramParametersWithUniforms,
} from 'three';
import { NOISE } from './surfaces.ts';
import { CAMERA_ANGLE, poseBetween, smoothingShare } from './view.ts';

// Heat is shown in several ways at once, so that nobody has to tell one colour from another: the object itself glows,
// steam rises from it, and the ground around it has a ring that closes during the warning and then turns into flames.

/** Seconds in which heat covers most of the way to a new strength. */
const CHANGE = 0.12;
/** Pulses per second during the warning, which is well below what could harm anyone. */
const PULSES = 1.5;
/** Metres of ground around an object that its ring and flames take up, and how much more for each metre of its size. */
const MARGIN = 0.32;
const MARGIN_SHARE = 0.12;
/** The most puffs of steam over one object, and how many of them there are during the warning. */
const PUFFS = 7;
const WARNING_PUFFS = 3;
/** Seconds that a puff takes to rise and fade. */
const RISE = 1.5;

/** Every kind that heats up in a Level. */
export function findHotKinds({ mechanics }: Pick<LevelFile, 'mechanics'>): ReadonlySet<string> {
  return new Set(mechanics.flatMap((mechanic) => (mechanic.type === 'heat' ? mechanic.kinds : [])));
}

/** How strongly something glows, from 0 to 1. `still` leaves out the pulses. */
export function glowOf({ phase, left, share }: Pick<HeatedObject, 'phase' | 'left' | 'share'>, still: boolean): number {
  if (phase === 'hot') return 1;
  if (phase === 'cool') return 0;
  const rising = 0.2 + 0.35 * share;
  return still ? rising : rising * (0.65 + 0.35 * Math.cos(left * PULSES * 2 * Math.PI));
}

/** The glow of every object in a Level, which changes gradually. */
export class Glow {
  readonly #levels: Float32Array;
  readonly #still: boolean;

  constructor(objects: number, still: boolean) {
    this.#levels = new Float32Array(objects);
    this.#still = still;
  }

  advance({ heated }: Pick<SimulationState, 'heated'>, seconds: number): void {
    const share = smoothingShare(seconds, CHANGE);
    for (const its of heated) this.#levels[its.object]! += (glowOf(its, this.#still) - this.#levels[its.object]!) * share;
  }

  of(object: number): number {
    return this.#levels[object]!;
  }
}

/** Lets a model glow from the ground up, as a pan over a flame does. It needs the fading, which passes on how much. */
export function addGlow(shader: WebGLProgramParametersWithUniforms, tall: number): void {
  shader.uniforms['glowTall'] = new Uniform(tall);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nuniform float glowTall;\nvarying vec2 vGlow;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = vec2(shown.w, clamp(position.y / glowTall + 0.5, 0.0, 1.0));');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec2 vGlow;')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.2, 0.03) * vGlow.x * mix(0.95, 0.28, smoothstep(0.0, 0.85, vGlow.y));');
}

const matrix = new Matrix4();
const position = new Vector3();
const rotation = new Quaternion();
const size = new Vector3();
const flat = new Quaternion();
/** The camera only ever looks one way, so every puff faces it. */
const FACING = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), (-CAMERA_ANGLE * Math.PI) / 180);
const FRONT = new Vector3();
const UP = new Vector3(0, 1, 0);

/** Some values for each of a number of instances, which change in every frame. */
function createChanging(values: number, instances: number): InstancedBufferAttribute {
  return new InstancedBufferAttribute(new Float32Array(instances * values), values).setUsage(DynamicDrawUsage);
}

/** Draws the ring, the flames and the steam of everything in a Level that heats up. */
export class HeatMarks {
  readonly group = new Group();
  readonly #still: boolean;
  readonly #count: number;
  readonly #rings: InstancedMesh;
  readonly #steam: InstancedMesh;
  /** For each ring, half the width and depth of its object, how much of the warning is over, and how hot it is. */
  readonly #places: InstancedBufferAttribute;
  /** For each puff, how solid it is and its own number. */
  readonly #puffs: InstancedBufferAttribute;
  readonly #time = new Uniform(0);
  readonly #hole = new Uniform(new Vector3());
  /** How strongly each object steams and burns now, by its place in the Level. */
  readonly #strength: Float32Array;

  constructor(level: Pick<LevelFile, 'mechanics'>, { objects }: Pick<SimulationState, 'objects'>, still: boolean) {
    this.#still = still;
    const kinds = findHotKinds(level);
    this.#count = objects.filter(({ spec }) => !spec.pickup && kinds.has(spec.kind)).length;
    this.#strength = new Float32Array(objects.length);

    const instances = Math.max(1, this.#count);
    this.#places = createChanging(4, instances);
    this.#puffs = createChanging(2, instances * PUFFS);
    const ground = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    ground.setAttribute('heat', this.#places);
    const puff = new PlaneGeometry(1, 1);
    puff.setAttribute('puff', this.#puffs);
    this.#rings = new InstancedMesh(ground, this.#createRingMaterial(), instances);
    this.#steam = new InstancedMesh(puff, createSteamMaterial(), instances * PUFFS);
    // Over the ground and everything painted on it, but below whatever stands there.
    this.#rings.renderOrder = -1;
    this.#steam.renderOrder = 4;
    for (const mesh of [this.#rings, this.#steam]) {
      mesh.instanceMatrix.setUsage(DynamicDrawUsage);
      mesh.frustumCulled = false;
      mesh.count = 0;
    }
    if (this.#count > 0) this.group.add(this.#rings, this.#steam);
  }

  draw({ heated, objects }: Pick<SimulationState, 'heated' | 'objects'>, hole: { readonly x: number; readonly z: number; readonly radius: number }, between: number, seconds: number): void {
    if (this.#count === 0) return;
    if (!this.#still) this.#time.value += seconds;
    this.#hole.value.set(hole.x, hole.z, hole.radius);
    const change = smoothingShare(seconds, CHANGE);
    let rings = 0;
    let puffs = 0;
    for (const { object, phase, share } of heated) {
      const strength = this.#strength[object]! + ((phase === 'hot' ? 1 : 0) - this.#strength[object]!) * change;
      this.#strength[object] = strength;
      const isWarning = phase === 'warning';
      if (!isWarning && strength < 0.01) continue;
      const each = objects[object]!;
      const [width, height, depth] = each.spec.size;
      poseBetween(each.previous, each, between, position, rotation);
      const { x, y, z } = position;

      // The ring lies flat, turned as the object is.
      FRONT.set(0, 0, 1).applyQuaternion(rotation);
      flat.setFromAxisAngle(UP, Math.atan2(FRONT.x, FRONT.z));
      const margin = 2 * (MARGIN + MARGIN_SHARE * Math.min(width, depth));
      this.#rings.setMatrixAt(rings, matrix.compose(position.set(x, 0, z), flat, size.set(width + 2 * margin, 1, depth + 2 * margin)));
      this.#places.setXYZW(rings, width / 2, depth / 2, isWarning ? share : 0, strength);
      rings += 1;

      const wide = 0.3 + 0.32 * Math.min(width, depth);
      for (let index = 0; index < PUFFS; index += 1) {
        const solidity = Math.max(strength, isWarning && index < WARNING_PUFFS ? 0.6 : 0);
        if (solidity < 0.02) continue;
        const own = object * 1.7 + index * 2.4;
        const life = (this.#time.value / RISE + index / PUFFS + object * 0.37) % 1;
        position.set(
          x + Math.sin(own) * width * 0.22 + Math.sin(life * 4 + own) * 0.14 * wide,
          y + height / 2 + life * (0.7 + 1.1 * wide),
          z + Math.cos(own * 1.3) * depth * 0.18,
        );
        this.#steam.setMatrixAt(puffs, matrix.compose(position, FACING, size.setScalar(wide * (0.55 + 0.75 * life))));
        this.#puffs.setXY(puffs, solidity * Math.min(1, life * 6) * (1 - life) ** 0.7, own);
        puffs += 1;
      }
    }
    this.#rings.count = rings;
    this.#steam.count = puffs;
    for (const attribute of [this.#rings.instanceMatrix, this.#steam.instanceMatrix, this.#places, this.#puffs]) attribute.needsUpdate = true;
  }

  dispose(): void {
    for (const mesh of [this.#rings, this.#steam]) {
      mesh.geometry.dispose();
      (mesh.material as MeshBasicMaterial).dispose();
      mesh.dispose();
    }
  }

  #createRingMaterial(): MeshBasicMaterial {
    const material = new MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { time: this.#time, hole: this.#hole });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 heat;\nvarying vec4 vHeat;\nvarying vec2 vPlace;\nvarying vec2 vGround;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vHeat = heat;
          vPlace = position.xz * vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[2].xyz));
          vGround = (instanceMatrix * vec4(position, 1.0)).xz;`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec4 vHeat;\nvarying vec2 vPlace;\nvarying vec2 vGround;\nuniform float time;\nuniform vec3 hole;\n${NOISE}`)
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (distance(vGround, hole.xy) < hole.z) discard;')
        .replace(
          '#include <map_fragment>',
          `{
            vec2 beyond = abs(vPlace) - vHeat.xy;
            float away = length(max(beyond, 0.0)) + min(max(beyond.x, beyond.y), 0.0);
            float margin = ${MARGIN.toFixed(2)} + ${MARGIN_SHARE.toFixed(2)} * 2.0 * min(vHeat.x, vHeat.y);
            float blur = fwidth(away) + 0.0001;
            // From 0 to 1 around it, starting at the back.
            float around = atan(vPlace.x, -vPlace.y) / 6.28318 + 0.5;

            // The warning: a pale track, on which a dark-edged ring closes as the time runs out.
            float track = 1.0 - smoothstep(margin * 0.3, margin * 0.3 + blur, abs(away - margin * 0.55));
            float inner = 1.0 - smoothstep(margin * 0.17, margin * 0.17 + blur, abs(away - margin * 0.55));
            float closed = step(around, vHeat.z);
            float warns = step(0.0001, vHeat.z);
            vec3 warningPaint = mix(vec3(0.27, 0.12, 0.1), mix(vec3(1.0, 0.93, 0.8), vec3(1.0, 0.42, 0.06), closed), inner);
            float warning = warns * track * mix(0.6, 1.0, closed);

            // Hot: tongues of flame that point straight out all the way round, over a glow on the ground beneath.
            vec2 rim = clamp(vPlace, -vHeat.xy, vHeat.xy);
            vec2 outward = (vPlace - rim) / max(length(vPlace - rim), 0.0001);
            vec2 tongues = (rim + outward * 0.45) * 3.4;
            float flicker = 0.7 * noise(tongues + vec2(time * 1.7, -time * 1.3)) + 0.3 * noise(tongues * 2.0 - vec2(time * 2.3, 7.0 - time * 2.9));
            float reach = margin * (0.45 + 1.35 * smoothstep(0.15, 0.85, flicker));
            float flame = 1.0 - smoothstep(reach - blur, reach + blur, away);
            float depth = clamp(away / reach, 0.0, 1.0);
            vec3 fire = mix(vec3(1.0, 0.9, 0.42), vec3(1.0, 0.47, 0.06), smoothstep(0.1, 0.6, depth));
            fire = mix(fire, vec3(0.78, 0.12, 0.05), smoothstep(0.68, 0.86, depth));

            float under = smoothstep(0.0, 0.7 * min(vHeat.x, vHeat.y), -away);
            fire = mix(fire, vec3(1.0, 0.5, 0.1), under);
            float hot = flame * smoothstep(0.0, 0.3, vHeat.w) * mix(1.0, 0.55, under);
            diffuseColor = vec4(mix(warningPaint, fire, hot), max(warning, hot));
          }`,
        );
    };
    return material;
  }
}

/** Round cartoon puffs, white with a soft shadow below, so that they show on a pale floor as well as on a dark one. */
function createSteamMaterial(): MeshBasicMaterial {
  const material = new MeshBasicMaterial({ transparent: true, depthWrite: false });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 puff;\nvarying vec2 vPuff;\nvarying vec2 vAt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPuff = puff;\nvAt = position.xy * 2.0;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPuff;\nvarying vec2 vAt;').replace(
      '#include <map_fragment>',
      `{
        // A small cloud: a ball with five others round it, of different sizes and turned differently on each.
        float edge = length(vAt) - 0.6;
        for (int lobe = 0; lobe < 5; lobe += 1) {
          float turn = vPuff.y + float(lobe) * 1.2566;
          float wide = 0.36 + 0.08 * sin(vPuff.y * 3.0 + float(lobe) * 2.6);
          edge = min(edge, length(vAt - 0.42 * vec2(cos(turn), sin(turn))) - wide);
        }
        float cover = 1.0 - smoothstep(-0.12, 0.04, edge);
        float shade = smoothstep(0.35, -0.85, vAt.y) * smoothstep(-0.55, 0.0, edge);
        diffuseColor = vec4(mix(vec3(1.0), vec3(0.6, 0.62, 0.76), shade), cover * vPuff.x * 0.88);
      }`,
    );
  };
  return material;
}
