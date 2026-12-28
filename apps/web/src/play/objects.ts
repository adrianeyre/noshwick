import type { Detail } from '@noshwick/models';
import type { ObjectState, SimulationState, Vec3 } from '@noshwick/simulation';
import {
  type BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Group,
  LatheGeometry,
  Matrix4,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NotEqualStencilFunc,
  Quaternion,
  RepeatWrapping,
  ReplaceStencilOp,
  SphereGeometry,
  SRGBColorSpace,
  Uniform,
  Vector2,
  Vector3,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { LoadedModel } from '../models/load.ts';
import { chooseDetail, distanceTo, pixelsPerMetre } from './detail.ts';
import { addGlow, Glow } from './heat.ts';
import { SYMBOL_COLOURS } from './icons.ts';
import { findHaunted } from './ghosts.ts';
import { addIdle, createClock } from './idle.ts';
import { createKey } from './key.ts';
import { addFading, DetailLayers, shareGeometry } from './layers.ts';
import type { Look } from './looks.ts';
import { bouncePose, nextBounce } from './running.ts';
import { Floating } from './tide.ts';
import { hidesHole, holeBetween, poseBetween, smoothingShare, viewScale } from './view.ts';
import { lean, nextTilt, nextWobble, rustleAt, stillLean } from './wobble.ts';

/** How solid an object is when it hides the hole. */
const FADED = 0.25;
const FADE_SECONDS = 0.12;
/** How strongly a piece trembles before a ghost moves it, beside a full wobble. */
const TREMBLE = 0.4;
/**
 * The outline around a Target: its colours, and how far each reaches in metres at the first Tier. Light stands out from
 * grass and dark things, and the edge around it from pale floors, also for players who see no colours.
 */
const OUTLINES = [{ colour: '#fffbe8', reach: 0.06 }, { colour: '#0c2c24', reach: 0.085 }] as const;

/** Repeats the pattern around a round object, or it would be stretched to about three times its height. */
function repeatAround(geometry: BufferGeometry): BufferGeometry {
  const uv = geometry.getAttribute('uv');
  for (let index = 0; index < uv.count; index += 1) uv.setX(index, uv.getX(index) * 3);
  return geometry;
}

function createGeometry({ shape, size: [width, height, depth], symbol }: Look): BufferGeometry {
  if (symbol) return createKey(symbol, [width, height, depth]);
  if (shape === 'sphere') return repeatAround(new SphereGeometry(width / 2, 40, 28));
  const edge = Math.min(width, height, depth) * 0.1;
  if (shape === 'box') return new RoundedBoxGeometry(width, height, depth, 4, edge);
  const radius = width / 2;
  const corner = (middle: number, from: number) =>
    Array.from({ length: 5 }, (_, step) => {
      const angle = ((from + step * 22.5) * Math.PI) / 180;
      return new Vector2(radius - edge + Math.cos(angle) * edge, middle + Math.sin(angle) * edge);
    });
  const outline = [new Vector2(0, -height / 2), ...corner(edge - height / 2, -90), ...corner(height / 2 - edge, 0), new Vector2(0, height / 2)];
  return repeatAround(new LatheGeometry(outline, 40));
}

/** Draws a material's pattern in greys, which the object's own colour then tints. */
function createPattern(material: Look['material']): CanvasTexture {
  const side = 256;
  const canvas = document.createElement('canvas');
  canvas.width = side;
  canvas.height = side;
  const context = canvas.getContext('2d');
  if (context) {
    context.fillStyle = '#fff';
    context.fillRect(0, 0, side, side);
    context.fillStyle = '#cfcfcf';
    context.strokeStyle = '#cfcfcf';
    context.lineWidth = 5;
    if (material === 'wood') for (const y of [0, 64, 128, 192]) context.fillRect(0, y, side, 7);
    if (material === 'metal') {
      context.strokeRect(20, 20, side - 40, side - 40);
      for (const x of [36, 128, 220]) for (const y of [36, 220]) context.fillRect(x - 5, y - 5, 10, 10);
    }
    if (material === 'stone') {
      // Scattered evenly without looking regular, and the same each time.
      for (let index = 1; index < 60; index += 1) context.fillRect(((index * 0.7549) % 1) * side, ((index * 0.5698) % 1) * side, 10, 7);
    }
    if (material === 'soft') for (const x of [32, 96, 160, 224]) context.fillRect(x, 0, 6, side);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

/** Marks where a Target is drawn, so that its outline stays off the Target itself. */
function markTarget(material: MeshStandardMaterial): void {
  material.stencilWrite = true;
  material.stencilRef = 1;
  material.stencilZPass = ReplaceStencilOp;
}

/**
 * Draws a slightly larger object wherever the object itself isn't, which leaves a rim around it.
 * `spread` is the way each point moves to make it larger. The rim is marked too, so that the next one stays off it.
 */
function createOutlineMaterial(colour: string, thickness: Uniform<number>, addMotion: (shader: WebGLProgramParametersWithUniforms) => void = () => {}): MeshBasicMaterial {
  const material = new MeshBasicMaterial({
    color: colour,
    side: DoubleSide,
    stencilWrite: true,
    stencilRef: 1,
    stencilFunc: NotEqualStencilFunc,
    stencilZPass: ReplaceStencilOp,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms['thickness'] = thickness;
    addMotion(shader);
    addFading(shader);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float thickness;\nattribute vec3 spread;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += spread * thickness;');
  };
  return material;
}

/** Every object of one kind. */
interface Batch {
  readonly kind: string;
  readonly isTarget: boolean;
  readonly layers: DetailLayers;
  /** Where its objects are in the Level's list. */
  readonly indices: readonly number[];
  /** How solid each of them is, from 0 to 1. */
  readonly solidity: Float32Array;
  /** Whether they are animals, which bounce as they run. */
  bounces: boolean;
}

export interface Frame {
  readonly state: SimulationState;
  /** How far the frame is between the last two steps, from 0 to 1. */
  readonly between: number;
  readonly eye: Vec3;
  /** Seconds of play since the last frame, which are none while paused. */
  readonly seconds: number;
  /** Seconds since the last frame, whether or not the game is paused. */
  readonly elapsed: number;
  /** Physical pixels down the screen. */
  readonly height: number;
  /** The best detail to draw, for whatever is near enough. */
  readonly quality: Detail;
}

const matrix = new Matrix4();
const position = new Vector3();
const rotation = new Quaternion();
const axis = new Vector3();
const tilt = new Quaternion();
const SIDEWAYS = new Vector3(1, 0, 0);
const ALONG = new Vector3(0, 0, 1);
const UPWARDS = new Vector3(0, 1, 0);
const SIZE = new Vector3(1, 1, 1);

/** Draws a Level's objects as instances, together with others of their kind and detail. It keeps nothing from one play to the next. */
export class ObjectBatches {
  readonly group = new Group();
  readonly #batches: readonly Batch[];
  readonly #patterns = new Map<Look['material'], CanvasTexture>();
  readonly #rims = OUTLINES.map(({ colour, reach }) => ({ colour, reach, thickness: new Uniform<number>(reach) }));
  readonly #wobbles: Float32Array;
  readonly #bounces: Float32Array;
  readonly #still: boolean;
  readonly #clock = createClock();
  readonly #hotKinds: ReadonlySet<string>;
  readonly #glow: Glow;
  readonly #floating: Floating;
  #time = 0;

  /** `still` leaves out the bounce, and lets things lean instead of wobble, for players who prefer less motion. `hotKinds` are those that heat up. */
  constructor(looks: readonly Look[], objects: readonly ObjectState[], still: boolean, hotKinds: ReadonlySet<string> = new Set()) {
    this.#still = still;
    this.#hotKinds = hotKinds;
    this.#glow = new Glow(objects.length, still);
    this.#floating = new Floating(objects.length, still);
    this.#wobbles = new Float32Array(objects.length);
    this.#bounces = new Float32Array(objects.length);
    this.#batches = looks.flatMap((look) => {
      const indices = objects.flatMap(({ spec }, index) => (!spec.pickup && spec.kind === look.kind ? [index] : []));
      if (indices.length === 0) return [];
      const geometry = createGeometry(look);
      geometry.setAttribute('spread', geometry.getAttribute('normal'));
      const material = new MeshStandardMaterial({
        // A key without a model is as plain and bright as its symbol, so that nothing distracts from its shape.
        map: look.symbol ? null : this.#pattern(look.material),
        color: new Color(look.symbol ? SYMBOL_COLOURS[look.symbol] : look.colour),
        roughness: look.material === 'metal' || look.material === 'plastic' ? 0.35 : 0.8,
      });
      material.onBeforeCompile = this.#addLooks(look.kind, look.size[1]);
      material.customProgramCacheKey = () => `simple, glows: ${hotKinds.has(look.kind)}`;
      if (look.isTarget) markTarget(material);
      const layers = new DetailLayers(this.group, indices.length);
      layers.add('simple', geometry, material, look.isTarget ? this.#rims.map(({ colour, thickness }) => createOutlineMaterial(colour, thickness)) : []);
      return [{ kind: look.kind, isTarget: look.isTarget, layers, indices, solidity: new Float32Array(indices.length).fill(1), bounces: false }];
    });
  }

  /** Draws a kind with its model instead of its simple shape, wherever this level of detail is the right one. */
  show(kind: string, detail: Detail, model: LoadedModel): void {
    const batch = this.#batches.find((each) => each.kind === kind);
    if (!batch || batch.layers.has(detail)) return;
    batch.bounces = !this.#still && (model.idle === 'breathe' || model.idle === 'peck');
    const material = model.material.clone();
    const addMotion = (shader: WebGLProgramParametersWithUniforms) => addIdle(shader, model.idle, model.tall, this.#clock);
    const moves = () => `moves: ${model.idle}`;
    const addLooks = this.#addLooks(kind, model.tall);
    material.onBeforeCompile = (shader) => {
      addMotion(shader);
      addLooks(shader);
    };
    // Shaders are shared by materials whose code looks alike, and this one's depends on the model.
    material.customProgramCacheKey = () => `${moves()}, glows: ${this.#hotKinds.has(kind)}`;
    if (batch.isTarget) markTarget(material);
    const rims = this.#rims.map(({ colour, thickness }) => {
      const rim = createOutlineMaterial(colour, thickness, addMotion);
      rim.customProgramCacheKey = moves;
      return rim;
    });
    batch.layers.add(detail, shareGeometry(model), material, batch.isTarget ? rims : []);
  }

  draw(frame: Frame): void {
    this.#time += frame.seconds;
    if (!this.#still) this.#clock.value = this.#time;
    this.#glow.advance(frame.state, frame.seconds);
    this.#floating.advance(frame.state, frame.seconds);
    for (const { reach, thickness } of this.#rims) thickness.value = reach * viewScale(frame.state.hole.radius);
    const { next } = frame.state;
    for (const batch of this.#batches) {
      // With Sorting, only the Targets whose turn it is stand out.
      batch.layers.showOutline(next === null || next === batch.kind);
      this.#drawBatch(batch, frame);
    }
  }

  dispose(): void {
    for (const { layers } of this.#batches) layers.dispose();
    for (const pattern of this.#patterns.values()) pattern.dispose();
  }

  /** Everything that a kind's shader needs besides its movement. */
  #addLooks(kind: string, tall: number): (shader: WebGLProgramParametersWithUniforms) => void {
    return (shader) => {
      addFading(shader);
      if (this.#hotKinds.has(kind)) addGlow(shader, tall);
    };
  }

  #pattern(material: Look['material']): CanvasTexture {
    const pattern = this.#patterns.get(material) ?? createPattern(material);
    this.#patterns.set(material, pattern);
    return pattern;
  }

  #drawBatch({ layers, solidity, indices, bounces }: Batch, { state, between, eye, seconds, elapsed, height, quality }: Frame): void {
    const { objects, hole, previousHole, hiding } = state;
    const share = smoothingShare(seconds, FADE_SECONDS);
    const speed = seconds > 0 ? Math.hypot(hole.x - previousHole.x, hole.z - previousHole.z) * 60 : 0;
    const drawn = holeBetween(previousHole, hole, between);
    // A sprinkler turns with its water, which physics needn't know because it is round.
    const turns = new Map(state.sprinklers.map(({ object, turned }) => [object, (turned * Math.PI) / 180]));
    const haunted = findHaunted(state.ghosts);
    layers.begin(elapsed);
    indices.forEach((index, instance) => {
      const object = objects[index]!;
      if (object.phase === 'swallowed' || object.isHidden) {
        layers.forget(instance);
        // What a crane brings next appears gradually where it is picked up.
        if (object.isCarried) solidity[instance] = 0;
        return;
      }
      poseBetween(object.previous, object, between, position, rotation);
      const turn = turns.get(index);
      if (turn) rotation.multiply(tilt.setFromAxisAngle(UPWARDS, turn));
      const floats = this.#floating.of(index, object.spec.size[1], seconds);
      if (floats) {
        position.y -= floats.down;
        rotation.premultiply(tilt.setFromAxisAngle(SIDEWAYS, floats.leanX)).premultiply(tilt.setFromAxisAngle(ALONG, floats.leanZ));
      }
      if (bounces) {
        const bounce = nextBounce(this.#bounces[index]!, object, seconds);
        this.#bounces[index] = bounce;
        const { up, rock } = bouncePose(bounce, object.spec.size[1], this.#time + index * 0.37);
        position.y += up;
        rotation.multiply(tilt.setFromAxisAngle(SIDEWAYS, rock));
      }
      const before = this.#wobbles[index]!;
      const shaken = object.isCarried ? 0 : this.#still ? nextTilt(before, object, hole, seconds) : nextWobble(before, object, hole, speed, seconds);
      this.#wobbles[index] = shaken;
      const own = haunted.has(index) ? TREMBLE : hiding.includes(index) ? rustleAt(this.#time, index) : 0;
      const wobble = this.#still ? shaken : Math.max(shaken, own);
      if (wobble > 0) {
        // Rocks towards and away from the hole, about the point on the ground beneath it.
        axis.set(position.z - drawn.z, 0, drawn.x - position.x).normalize();
        tilt.setFromAxisAngle(axis, this.#still ? stillLean(wobble, object, hole) : lean(wobble, object, hole, this.#time + index * 0.13));
        const { x, z } = position;
        position.set(0, position.y, 0).applyQuaternion(tilt);
        position.set(position.x + x, position.y, position.z + z);
        rotation.premultiply(tilt);
      }
      solidity[instance]! += ((hidesHole(object, eye, drawn) ? FADED : 1) - solidity[instance]!) * share;
      const pixels = pixelsPerMetre(distanceTo(eye, position.x, position.y, position.z, object.spec.size), height);
      const detail = chooseDetail(pixels, layers.detailOf(instance), quality);
      layers.place(instance, matrix.compose(position, rotation, SIZE), detail, solidity[instance], this.#glow.of(index));
    });
    layers.end();
  }
}
