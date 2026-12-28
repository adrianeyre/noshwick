import type { Detail, PartKind, Rig } from '@noshwick/models';
import { type BufferAttribute, type InterleavedBufferAttribute, Matrix4, Mesh, type MeshStandardMaterial, Vector3, type WebGLRenderer } from 'three';
import { findAvatarFile } from '../models/files.ts';
import { prepareTextures, readModel } from '../models/load.ts';
import { type AvatarLook, avatarParts } from './appearance.ts';
import type { Part, PartMesh } from './fit.ts';

export interface LoadedPart extends Part {
  readonly material: MeshStandardMaterial;
}

/** Every part of one Avatar. The body always comes first, because the others hang from its bones. */
export type LoadedAvatar = readonly { readonly kind: PartKind; readonly part: LoadedPart }[];

/** Parts use a renderer's graphics memory, so each keeps its own until it is thrown away. */
const loaded = new WeakMap<WebGLRenderer, Map<string, Promise<LoadedPart>>>();

/** Compression stores some numbers as whole ones, and the attribute turns them back. */
function unpack(attribute: BufferAttribute | InterleavedBufferAttribute): Float32Array {
  const { count, itemSize } = attribute;
  const result = new Float32Array(count * itemSize);
  for (let point = 0; point < count; point += 1) {
    for (let axis = 0; axis < itemSize; axis += 1) result[point * itemSize + axis] = attribute.getComponent(point, axis);
  }
  return result;
}

const place = new Vector3();

function transform(values: Float32Array, matrix: Matrix4): Float32Array {
  for (let index = 0; index < values.length; index += 3) place.fromArray(values, index).applyMatrix4(matrix).toArray(values, index);
  return values;
}

function readMesh({ name, geometry, matrixWorld, morphTargetDictionary = {} }: Mesh): PartMesh {
  const attribute = (key: string) => geometry.getAttribute(key);
  const scale = new Matrix4().makeScale(...new Vector3().setFromMatrixScale(matrixWorld).toArray());
  const targets = geometry.morphAttributes.position ?? [];
  return {
    name,
    position: transform(unpack(attribute('position')), matrixWorld),
    normal: unpack(attribute('normal')),
    uv: unpack(attribute('uv')),
    joints: Uint8Array.from(unpack(attribute('skinIndex'))),
    weights: unpack(attribute('skinWeight')),
    zone: Uint8Array.from(unpack(attribute('_zone'))),
    index: Uint32Array.from(geometry.index!.array),
    keys: new Map(Object.entries(morphTargetDictionary).map(([key, number]) => [key, transform(unpack(targets[number]!), scale)])),
  };
}

async function load(renderer: WebGLRenderer, url: string): Promise<LoadedPart> {
  const { scene, parser } = await readModel(renderer, url, true);
  scene.updateMatrixWorld(true);
  const meshes: Mesh[] = [];
  scene.traverse((object) => {
    if (object instanceof Mesh) meshes.push(object);
  });
  const material = meshes[0]?.material as MeshStandardMaterial | undefined;
  const { rig } = (parser.json as { extras: { rig: Rig } }).extras;
  if (!material) throw new Error(`${url} has no mesh`);
  prepareTextures(renderer, material);
  return { rig, meshes: meshes.map(readMesh), material };
}

function loadPart(renderer: WebGLRenderer, name: string, detail: Detail): Promise<LoadedPart> {
  const url = findAvatarFile(name, detail)?.url;
  if (!url) return Promise.reject(new Error(`The Avatar has no part called "${name}" at ${detail} detail`));
  const known = loaded.get(renderer) ?? new Map<string, Promise<LoadedPart>>();
  loaded.set(renderer, known);
  const existing = known.get(url);
  if (existing) return existing;
  const loading = load(renderer, url);
  known.set(url, loading);
  // Lets a failed download be tried again.
  loading.catch(() => known.delete(url));
  return loading;
}

/** Downloads the parts that a look uses. */
export function loadAvatar(renderer: WebGLRenderer, look: AvatarLook, detail: Detail): Promise<LoadedAvatar> {
  return Promise.all(avatarParts(look).map(async ({ kind, name }) => ({ kind, part: await loadPart(renderer, name, detail) })));
}
