import { readFileSync } from 'node:fs';
import type { Accessor } from '@gltf-transform/core';
import type { Rig } from '@noshwick/models';
import { createIO } from '@noshwick/models/files';
import { Matrix4, Vector3 } from 'three';
import type { Part, PartMesh } from '../src/avatar/fit.ts';

const io = await createIO();

function unpack(accessor: Accessor): Float32Array {
  const size = accessor.getElementSize();
  const result = new Float32Array(accessor.getCount() * size);
  for (let point = 0; point < accessor.getCount(); point += 1) result.set(accessor.getElement(point, []), point * size);
  return result;
}

function transform(values: Float32Array, matrix: Matrix4): Float32Array {
  const place = new Vector3();
  for (let index = 0; index < values.length; index += 3) place.fromArray(values, index).applyMatrix4(matrix).toArray(values, index);
  return values;
}

/** Reads a finished part of the Avatar without a browser, as load.ts does in one. */
export async function readPart(name: string, detail: string): Promise<Part> {
  const file = new URL(`../../../packages/models/avatar/built/${name}/${detail}.glb`, import.meta.url);
  const root = (await io.readBinary(readFileSync(file))).getRoot();
  const meshes = root.listNodes().flatMap((node): PartMesh[] => {
    const primitive = node.getMesh()?.listPrimitives()[0];
    if (!primitive) return [];
    const matrix = new Matrix4().fromArray(node.getWorldMatrix());
    const scale = new Matrix4().makeScale(...new Vector3().setFromMatrixScale(matrix).toArray());
    const read = (attribute: string) => unpack(primitive.getAttribute(attribute)!);
    const names = node.getMesh()!.getExtras()['targetNames'] as string[];
    return [{
      name: node.getName(),
      position: transform(read('POSITION'), matrix),
      normal: read('NORMAL'),
      uv: read('TEXCOORD_0'),
      joints: Uint8Array.from(read('JOINTS_0')),
      weights: read('WEIGHTS_0'),
      zone: Uint8Array.from(read('_ZONE')),
      index: Uint32Array.from(primitive.getIndices()!.getArray()!),
      keys: new Map(primitive.listTargets().map((target, index) => [names[index]!, transform(unpack(target.getAttribute('POSITION')!), scale)])),
    }];
  });
  return { rig: root.getExtras()['rig'] as Rig, meshes };
}
