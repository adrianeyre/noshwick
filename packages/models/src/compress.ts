import { readFile } from 'node:fs/promises';
import { type Document, Logger, type Material, type NodeIO, type Texture } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRTextureBasisu } from '@gltf-transform/extensions';
import { meshopt, prune, weld } from '@gltf-transform/functions';
import { encodeToKTX2 } from 'ktx2-encoder';
import { MeshoptEncoder } from 'meshoptimizer';
import type { Detail } from './details.ts';

const TEXTURES = ['colour', 'surface', 'normal'] as const;

/**
 * Phones and desktops both keep these compressed in graphics memory: they become ASTC on phones and BC7 on
 * most desktops. UASTC is the better but larger of KTX2's two kinds, and only normals need it, because
 * mistakes in them show as dents.
 */
async function encodeTexture(pixels: Uint8Array, name: (typeof TEXTURES)[number]): Promise<Uint8Array> {
  const size = Math.sqrt(pixels.byteLength / 4);
  const isColour = name === 'colour';
  return encodeToKTX2(pixels, {
    imageDecoder: async (data) => ({ width: size, height: size, data }),
    isUASTC: name === 'normal',
    isNormalMap: name === 'normal',
    isPerceptual: isColour,
    isSetKTX2SRGBTransferFunc: isColour,
    qualityLevel: 255,
    compressionLevel: 3,
    uastcLDRQualityLevel: 1,
    enableRDO: true,
    rdoQualityLevel: 3,
    needSupercompression: true,
    generateMipmap: true,
  });
}

/** A square texture at half its size. Each of its points is the average of four. */
export function halve(pixels: Uint8Array): Uint8Array<ArrayBuffer> {
  const size = Math.sqrt(pixels.byteLength / 4);
  const half = size / 2;
  const result = new Uint8Array(half * half * 4);
  for (let y = 0; y < half; y += 1) {
    for (let x = 0; x < half; x += 1) {
      for (let channel = 0; channel < 4; channel += 1) {
        const from = (y * 2 * size + x * 2) * 4 + channel;
        const sum = pixels[from]! + pixels[from + 4]! + pixels[from + size * 4]! + pixels[from + size * 4 + 4]!;
        result[(y * half + x) * 4 + channel] = Math.round(sum / 4);
      }
    }
  }
  return result;
}

/** Gives every mesh of a document one material, made of the textures that Blender baked. Those named in `halved` are made smaller. */
export async function addMaterial(document: Document, folder: string, detail: Detail, doubleSided: boolean, halved: readonly string[] = []): Promise<void> {
  document.setLogger(new Logger(Logger.Verbosity.WARN));
  document.createExtension(KHRTextureBasisu).setRequired(true);
  const material: Material = document.createMaterial('model').setDoubleSided(doubleSided).setRoughnessFactor(1).setMetallicFactor(1);
  // The encoder prints pages of details, and has no setting that stops it.
  const print = console.log;
  console.log = () => {};
  const [colour, surface, normal] = await Promise.all(
    TEXTURES.map(async (name): Promise<Texture> => {
      const pixels = new Uint8Array(await readFile(`${folder}/${detail}-${name}.rgba`));
      return document.createTexture(name).setMimeType('image/ktx2').setImage(await encodeTexture(halved.includes(name) ? halve(pixels) : pixels, name));
    }),
  ).finally(() => {
    console.log = print;
  });
  material.setBaseColorTexture(colour!).setMetallicRoughnessTexture(surface!).setOcclusionTexture(surface!).setNormalTexture(normal!);
  for (const mesh of document.getRoot().listMeshes()) {
    for (const primitive of mesh.listPrimitives()) primitive.setMaterial(material);
  }
}

/** Joins the shape and textures that Blender wrote into one compressed file. */
export async function compressModel(io: NodeIO, folder: string, detail: Detail): Promise<Uint8Array> {
  const document = await io.read(`${folder}/${detail}.glb`);
  const { doubleSided } = JSON.parse(await readFile(`${folder}/${detail}.json`, 'utf8')) as { doubleSided: boolean };
  await addMaterial(document, folder, detail, doubleSided);
  await document.transform(
    weld(),
    prune(),
    meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 14 }),
  );
  document.createExtension(EXTMeshoptCompression).setRequired(true);
  return io.writeBinary(document);
}
