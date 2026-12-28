import { getBounds, NodeIO, type vec3 } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

export interface ModelFacts {
  readonly kilobytes: number;
  readonly triangles: number;
  readonly textures: readonly { readonly name: string; readonly type: string; readonly size: readonly [number, number] }[];
  /** The corners of the visible shape, in metres. */
  readonly min: vec3;
  readonly max: vec3;
}

export async function createIO(): Promise<NodeIO> {
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
  return new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
}

/** Reads the facts that have limits from a finished model. */
export async function inspectModel(io: NodeIO, file: Uint8Array): Promise<ModelFacts> {
  const root = (await io.readBinary(file)).getRoot();
  const primitives = root.listMeshes().flatMap((mesh) => mesh.listPrimitives());
  const corners = primitives.map((primitive) => primitive.getIndices() ?? primitive.getAttribute('POSITION'));
  const scene = root.getDefaultScene() ?? root.listScenes()[0];
  if (!scene) throw new Error('The model has no scene');
  return {
    kilobytes: file.byteLength / 1000,
    triangles: corners.reduce((sum, accessor) => sum + (accessor?.getCount() ?? 0) / 3, 0),
    textures: root.listTextures().map((texture) => ({
      name: texture.getName(),
      type: texture.getMimeType(),
      size: texture.getSize() ?? [0, 0],
    })),
    ...getBounds(scene),
  };
}
