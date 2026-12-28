import { type Detail, detailsFor, type Idle, type ModelRecord, sceneryDetail } from '@noshwick/models';
import { BufferAttribute, type BufferGeometry, Mesh, type MeshStandardMaterial, Vector3, type WebGLRenderer } from 'three';
import { type GLTF, GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { storage } from '../worlds/storage.ts';
import { hasModel, models } from './catalogue.ts';

/** A model is one mesh with one material, so that many copies can be drawn at once with an InstancedMesh. */
export interface LoadedModel {
  /** In metres, centred on the middle of its collision shape, with its front facing +z. */
  readonly geometry: BufferGeometry;
  readonly material: MeshStandardMaterial;
  /** Its height in metres, and how it moves by itself. */
  readonly tall: number;
  /** Its collision shape's width, height and depth in metres. */
  readonly size: ModelRecord['collision']['size'];
  readonly idle: Idle | undefined;
}

/** Models use a renderer's graphics memory, so each keeps its own until it is thrown away. */
const loaded = new WeakMap<WebGLRenderer, Map<string, Promise<LoadedModel>>>();
let shared: GLTFLoader | undefined;
let textures: KTX2Loader | undefined;

/** Gets what unpacks textures, so that models can later be loaded without the network. */
export async function prepareModels(): Promise<void> {
  textures ??= new KTX2Loader();
  try {
    await textures.init();
  } catch (error) {
    // This one would only fail again. Another can still succeed, unless a renderer already uses this one.
    if (!shared) textures = undefined;
    throw error;
  }
}

/** One loader for every renderer, because it starts workers. All of them run on the same graphics chip. */
function getLoader(renderer: WebGLRenderer): GLTFLoader {
  shared ??= new GLTFLoader().setKTX2Loader((textures ??= new KTX2Loader()).detectSupport(renderer)).setMeshoptDecoder(MeshoptDecoder);
  return shared;
}

/** Reads a model file, from the device if it is there. With `keep`, a file that has to be downloaded then stays. */
export async function readModel(renderer: WebGLRenderer, url: string, keep: boolean): Promise<GLTF> {
  return getLoader(renderer).parseAsync(await storage.read(url, { keep }), '');
}

/** Sends a material's textures to the graphics chip now, because doing so when they are first seen would hold up a frame. */
export function prepareTextures(renderer: WebGLRenderer, { map, normalMap, roughnessMap }: MeshStandardMaterial): void {
  // Two of them can be the same one.
  for (const texture of new Set([map, normalMap, roughnessMap])) {
    if (!texture) continue;
    texture.anisotropy = 8;
    renderer.initTexture(texture);
  }
}

/**
 * Adds the way each point moves when a slightly larger copy is drawn as an outline. Points that share a place but
 * not a normal, such as a corner's, must move together, or the outline would split open there.
 */
function addSpread(geometry: BufferGeometry): void {
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const sums = new Map<string, Vector3>();
  const places = Array.from({ length: position.count }, (_, index) => {
    const place = [position.getX(index), position.getY(index), position.getZ(index)].map((value) => Math.round(value * 2000)).join();
    const sum = sums.get(place) ?? new Vector3();
    sums.set(place, sum.add(new Vector3().fromBufferAttribute(normal, index)));
    return sum;
  });
  const spread = new Float32Array(position.count * 3);
  places.forEach((sum, index) => sum.normalize().toArray(spread, index * 3));
  geometry.setAttribute('spread', new BufferAttribute(spread, 3));
}

async function load(renderer: WebGLRenderer, url: string, { collision, idle }: ModelRecord, keep: boolean): Promise<LoadedModel> {
  const { scene } = await readModel(renderer, url, keep);
  scene.updateMatrixWorld(true);
  let mesh: Mesh<BufferGeometry, MeshStandardMaterial> | undefined;
  scene.traverse((object) => {
    if (object instanceof Mesh) mesh ??= object;
  });
  if (!mesh) throw new Error(`${url} has no mesh`);
  const { geometry, material, matrixWorld } = mesh;
  // Compression stores positions as whole numbers, and the node's matrix turns them back into metres.
  for (const name of ['position', 'normal'] as const) {
    const packed = geometry.getAttribute(name);
    const unpacked = new Float32Array(packed.count * 3);
    for (let index = 0; index < packed.count; index += 1) {
      unpacked.set([packed.getX(index), packed.getY(index), packed.getZ(index)], index * 3);
    }
    geometry.setAttribute(name, new BufferAttribute(unpacked, 3));
  }
  geometry.applyMatrix4(matrixWorld);
  addSpread(geometry);
  prepareTextures(renderer, material);
  return { geometry, material, tall: collision.size[1], size: collision.size, idle };
}

type OnLoad = (kind: string, detail: Detail, model: LoadedModel) => void;

/**
 * Loads the models for the kinds of object in a Level that have one, at every level of detail that the quality
 * needs, and passes on each when it is ready. A kind without a model, or whose files fail, keeps its simple shape
 * or the detail that it has, so the Level can always be played. Returns whether everything loaded.
 */
export function loadModels(
  renderer: WebGLRenderer,
  kinds: readonly { readonly kind: string; readonly shape: string; readonly size: readonly number[] }[],
  quality: Detail,
  onLoad: OnLoad,
): Promise<boolean> {
  return loadEach(renderer, kinds.filter(hasModel).map(({ kind }) => kind), quality, onLoad);
}

/** Loads the models of what is always there, such as walls and people. It returns whether everything loaded, like `loadModels`. */
export function loadKinds(renderer: WebGLRenderer, kinds: readonly string[], quality: Detail, onLoad: OnLoad): Promise<boolean> {
  return loadEach(renderer, kinds.filter((kind) => models.has(kind)), quality, onLoad);
}

/** Loads the models for a Level's scenery. It is never close, so it needs less detail than the objects. */
export function loadScenery(renderer: WebGLRenderer, kinds: readonly string[], quality: Detail, onLoad: OnLoad): Promise<boolean> {
  return loadEach(renderer, kinds, sceneryDetail(quality), onLoad);
}

async function loadEach(renderer: WebGLRenderer, kinds: readonly string[], best: Detail, onLoad: OnLoad): Promise<boolean> {
  let complete = true;
  // The smallest first, so that every simple shape is replaced as soon as possible.
  for (const detail of detailsFor(best).toReversed()) {
    // oxlint-disable-next-line no-await-in-loop -- the larger files would hold up the smaller ones
    await Promise.all(
      kinds.map(async (kind) => {
        try {
          onLoad(kind, detail, await loadModel(renderer, kind, detail, { keep: true }));
        } catch (error) {
          complete = false;
          console.error(error);
        }
      }),
    );
  }
  return complete;
}

/** Loads a model, or returns the one already loaded. With `keep`, its file stays on the device. */
export function loadModel(renderer: WebGLRenderer, kind: string, detail: Detail, { keep = false }: { keep?: boolean } = {}): Promise<LoadedModel> {
  const model = models.get(kind);
  if (!model) return Promise.reject(new Error(`There is no model for "${kind}"`));
  const url = model.urls[detail];
  const known = loaded.get(renderer) ?? new Map<string, Promise<LoadedModel>>();
  loaded.set(renderer, known);
  const existing = known.get(url);
  if (existing) return existing;
  const loading = load(renderer, url, model.record, keep);
  known.set(url, loading);
  // Lets a failed download be tried again.
  loading.catch(() => known.delete(url));
  return loading;
}
