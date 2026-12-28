import { type Detail, DETAILS } from '@noshwick/models';
import {
  BufferGeometry,
  DynamicDrawUsage,
  type Group,
  InstancedBufferAttribute,
  InstancedMesh,
  type Material,
  type Matrix4,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import type { LoadedModel } from '../models/load.ts';

/** Seconds in which one level of detail turns into another. */
const CHANGE = 0.4;

/** A kind's levels of detail, and the simple shape that stands in until a model has arrived. */
export type LayerName = Detail | 'simple';

/**
 * Draws only some pixels of an object: those whose place in a fixed, scattered pattern is between the two numbers in
 * `shown`. An object fades by covering less of the pattern, so it needs no sorting. While it changes detail, each of
 * the two shapes has its own part of the pattern, so together they never leave a gap and nothing pops.
 */
export function addFading(shader: WebGLProgramParametersWithUniforms): void {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec4 shown;\nvarying vec2 vShown;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvShown = shown.xy;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec2 vShown;')
    .replace(
      '#include <clipping_planes_fragment>',
      `#include <clipping_planes_fragment>
      float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      if (noise < vShown.x || noise > vShown.y) discard;`,
    );
}

/** The points and textures are shared with everything else that draws the model, but which instances are shown is not. */
export function shareGeometry(model: Pick<LoadedModel, 'geometry'>): BufferGeometry {
  const geometry = new BufferGeometry().setIndex(model.geometry.index);
  for (const [name, attribute] of Object.entries(model.geometry.attributes)) geometry.setAttribute(name, attribute);
  return geometry;
}

interface Layer {
  readonly mesh: InstancedMesh;
  /** The rims around it, from the inside out. */
  readonly outlines: readonly InstancedMesh[];
  /** For each instance, the part of the pattern to draw, from 0 to 1, its own number, which never changes, and how much it glows. */
  readonly shown: InstancedBufferAttribute;
  count: number;
}

/** Which layer an instance is drawn with, and which one it is changing from. */
interface Showing {
  layer: LayerName;
  from: LayerName | null;
  /** How far it has changed, from 0 to 1. */
  share: number;
}

/** Draws every object of one kind, each at its own level of detail. A level that nothing uses costs nothing. */
export class DetailLayers {
  readonly #group: Group;
  readonly #capacity: number;
  readonly #layers = new Map<LayerName, Layer>();
  readonly #showing: (Showing | undefined)[];
  #seconds = 0;

  constructor(group: Group, capacity: number) {
    this.#group = group;
    this.#capacity = capacity;
    this.#showing = Array.from({ length: capacity });
  }

  has(name: LayerName): boolean {
    return this.#layers.has(name);
  }

  /** Adds a level of detail. It owns the geometry and materials from now on. */
  add(name: LayerName, geometry: BufferGeometry, material: Material, rims: readonly Material[] = []): void {
    const shown = new InstancedBufferAttribute(new Float32Array(this.#capacity * 4), 4).setUsage(DynamicDrawUsage);
    geometry.setAttribute('shown', shown);
    const mesh = new InstancedMesh(geometry, material, this.#capacity);
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    // Its objects are all over the Level, so its own bounds say nothing useful.
    mesh.frustumCulled = false;
    mesh.count = 0;
    const outlines = rims.map((rim, index) => {
      const outline = new InstancedMesh(geometry, rim, this.#capacity);
      outline.instanceMatrix = mesh.instanceMatrix;
      outline.frustumCulled = false;
      outline.count = 0;
      // After every Target and every rim further in, whose marks it needs.
      outline.renderOrder = 1 + index / 10;
      return outline;
    });
    this.#layers.set(name, { mesh, outlines, shown, count: 0 });
    this.#group.add(mesh, ...outlines);
  }

  /** Whether to draw the outline of what has one. */
  showOutline(visible: boolean): void {
    for (const { outlines } of this.#layers.values()) for (const outline of outlines) outline.visible = visible;
  }

  /** The level of detail that an instance has now, if it has one. */
  detailOf(instance: number): Detail | undefined {
    const layer = this.#showing[instance]?.layer;
    return layer === 'simple' ? undefined : layer;
  }

  /** Starts a frame. Every instance to draw must then be placed again. */
  begin(seconds: number): void {
    this.#seconds = seconds;
    for (const layer of this.#layers.values()) layer.count = 0;
  }

  /** Draws an instance as near to the wanted detail as has arrived. `solidity` is how much of it to draw, and `glow` how hot it looks, both from 0 to 1. */
  place(instance: number, matrix: Matrix4, wanted: Detail, solidity = 1, glow = 0): void {
    const layer = this.#nearest(wanted);
    if (!layer) return;
    const showing = this.#showing[instance] ?? { layer, from: null, share: 1 };
    this.#showing[instance] = showing;
    if (showing.from !== null) {
      showing.share = Math.min(1, showing.share + this.#seconds / CHANGE);
      if (showing.share === 1) showing.from = null;
    }
    // A change always finishes before the next one starts, because only two shapes can share the pattern.
    if (showing.from === null && showing.layer !== layer) {
      showing.from = showing.layer;
      showing.layer = layer;
      showing.share = 0;
    }
    const { from, share } = showing;
    if (share > 0) this.#put(showing.layer, instance, matrix, 0, Math.min(share, solidity), glow);
    if (from !== null && solidity > share) this.#put(from, instance, matrix, share, solidity, glow);
  }

  /** Forgets an instance that is gone, so that it doesn't change from its old detail if it comes back. */
  forget(instance: number): void {
    this.#showing[instance] = undefined;
  }

  /** Forgets every instance but these. */
  keepOnly(instances: ReadonlySet<number>): void {
    this.#showing.forEach((_, instance) => {
      if (!instances.has(instance)) this.forget(instance);
    });
  }

  end(): void {
    for (const { mesh, outlines, shown, count } of this.#layers.values()) {
      mesh.count = count;
      for (const outline of outlines) outline.count = count;
      if (count === 0) continue;
      mesh.instanceMatrix.needsUpdate = true;
      shown.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const { mesh, outlines } of this.#layers.values()) {
      mesh.geometry.dispose();
      for (const each of [mesh, ...outlines]) {
        each.dispose();
        (each.material as Material).dispose();
      }
    }
  }

  /** The wanted detail, or else the best below it, or else whatever there is. */
  #nearest(wanted: Detail): LayerName | undefined {
    const from = DETAILS.indexOf(wanted);
    return [...DETAILS.slice(from), ...DETAILS.slice(0, from).toReversed(), 'simple' as const].find((name) => this.#layers.has(name));
  }

  #put(name: LayerName, instance: number, matrix: Matrix4, start: number, end: number, glow: number): void {
    const layer = this.#layers.get(name)!;
    layer.mesh.setMatrixAt(layer.count, matrix);
    layer.shown.setXYZW(layer.count, start, end, instance, glow);
    layer.count += 1;
  }
}
