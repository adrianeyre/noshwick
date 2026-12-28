import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { Document, type GLTF, Logger, type NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression } from '@gltf-transform/extensions';
import { meshopt, prune } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import limits from '../limits.json' with { type: 'json' };
import { isDrawn, type Rig } from './avatar.ts';
import { addMaterial } from './compress.ts';
import { DETAILS, type Detail } from './details.ts';
import { parsePartRecord, type PartRecord } from './record.ts';

const TYPES = { SCALAR: 'SCALAR', VEC2: 'VEC2', VEC3: 'VEC3', VEC4: 'VEC4' } as const satisfies Partial<Record<GLTF.AccessorType, string>>;

/** Where a list of numbers starts in the .bin file, in bytes, and how many there are. */
type Stored = readonly [start: number, count: number];

interface StoredMesh {
  readonly name: string;
  readonly index: Stored;
  readonly position: Stored;
  readonly normal: Stored;
  readonly uv: Stored;
  readonly joints: Stored;
  readonly weights: Stored;
  readonly zone: Stored;
  /** How far each point moves for each body shape, face and expression. */
  readonly keys: Readonly<Record<string, Stored>>;
}

interface StoredPart {
  readonly doubleSided: boolean;
  readonly meshes: readonly StoredMesh[];
  readonly rig: Rig;
}

/** Puts what Blender wrote for one part of the Avatar into one compressed file. */
export async function compressPart(io: NodeIO, folder: string, detail: Detail): Promise<Uint8Array> {
  const binary = await readFile(`${folder}/${detail}.bin`);
  const { doubleSided, meshes, rig } = JSON.parse(await readFile(`${folder}/${detail}.json`, 'utf8')) as StoredPart;
  const document = new Document();
  const buffer = document.createBuffer();
  const root = document.getRoot();
  // The bones are not nodes, because the web app moves them to fit the chosen body shape before it makes any.
  root.setExtras({ rig });
  const scene = document.createScene('avatar');
  root.setDefaultScene(scene);

  const read = <T extends Float32Array | Uint32Array | Uint8Array>(make: { new (data: ArrayBuffer): T; BYTES_PER_ELEMENT: number }, [start, count]: Stored, width: number): T =>
    new make(binary.buffer.slice(binary.byteOffset + start, binary.byteOffset + start + count * width * make.BYTES_PER_ELEMENT) as ArrayBuffer);
  const accessor = (type: GLTF.AccessorType, array: Float32Array<ArrayBuffer> | Uint32Array<ArrayBuffer> | Uint8Array<ArrayBuffer>) =>
    document.createAccessor().setType(type).setArray(array).setBuffer(buffer);
  const { VEC2, VEC3, VEC4, SCALAR } = TYPES;

  for (const stored of meshes) {
    const primitive = document
      .createPrimitive()
      .setIndices(accessor(SCALAR, read(Uint32Array<ArrayBuffer>, stored.index, 1)))
      .setAttribute('POSITION', accessor(VEC3, read(Float32Array<ArrayBuffer>, stored.position, 3)))
      .setAttribute('NORMAL', accessor(VEC3, read(Float32Array<ArrayBuffer>, stored.normal, 3)))
      .setAttribute('TEXCOORD_0', accessor(VEC2, read(Float32Array<ArrayBuffer>, stored.uv, 2)))
      .setAttribute('JOINTS_0', accessor(VEC4, read(Uint8Array<ArrayBuffer>, stored.joints, 4)))
      .setAttribute('WEIGHTS_0', accessor(VEC4, read(Float32Array<ArrayBuffer>, stored.weights, 4)))
      .setAttribute('_ZONE', accessor(SCALAR, read(Uint8Array<ArrayBuffer>, stored.zone, 1)));
    const names = Object.keys(stored.keys);
    for (const name of names) {
      primitive.addTarget(document.createPrimitiveTarget(name).setAttribute('POSITION', accessor(VEC3, read(Float32Array<ArrayBuffer>, stored.keys[name]!, 3))));
    }
    const mesh = document.createMesh(stored.name).addPrimitive(primitive).setExtras({ targetNames: names }).setWeights(names.map(() => 0));
    scene.addChild(document.createNode(stored.name).setMesh(mesh));
  }

  // An Avatar is several files, so each must be small. Its shapes are smooth, and colour carries most of what is seen.
  await addMaterial(document, folder, detail, doubleSided, detail === 'high' ? ['normal'] : ['normal', 'surface']);
  // It warns that it leaves the zones alone. They are whole numbers and must stay so.
  document.setLogger(new Logger(Logger.Verbosity.ERROR));
  await document.transform(
    prune({ keepAttributes: true }),
    meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 14 }),
  );
  document.createExtension(EXTMeshoptCompression).setRequired(true);
  return io.writeBinary(document);
}

// Checks.

export interface PartFacts {
  readonly kind: PartRecord['kind'];
  readonly kilobytes: number;
  /** The triangles of each mesh. */
  readonly meshes: Readonly<Record<string, number>>;
  readonly textures: readonly { readonly name: string; readonly type: string; readonly size: readonly [number, number] }[];
  readonly rig: Rig;
}

export async function inspectPart(io: NodeIO, file: Uint8Array, kind: PartRecord['kind']): Promise<PartFacts> {
  const root = (await io.readBinary(file)).getRoot();
  return {
    kind,
    kilobytes: file.byteLength / 1000,
    meshes: Object.fromEntries(root.listMeshes().map((mesh) => [mesh.getName(), mesh.listPrimitives().reduce((sum, primitive) => sum + primitive.getIndices()!.getCount() / 3, 0)])),
    textures: root.listTextures().map((texture) => ({ name: texture.getName(), type: texture.getMimeType(), size: texture.getSize() ?? [0, 0] })),
    rig: root.getExtras()['rig'] as Rig,
  };
}

/** How much one whole Avatar takes, with only the meshes that are drawn together. */
export function assemble(parts: readonly PartFacts[], headwear = true): { triangles: number; kilobytes: number } {
  const wearing = { outfit: parts.find(({ kind }) => kind === 'outfit')?.rig, headwear, hair: parts.some(({ kind }) => kind === 'hair') };
  const drawn = parts.flatMap(({ kind, meshes }) => Object.entries(meshes).filter(([name]) => isDrawn(kind, name, wearing)));
  return {
    triangles: drawn.reduce((sum, [, count]) => sum + count, 0),
    kilobytes: parts.reduce((sum, { kilobytes }) => sum + kilobytes, 0),
  };
}

/** Compares every Avatar that can be put together at one level of detail with the size limits of one Avatar. */
export function findAvatarProblems(parts: ReadonlyMap<string, PartFacts>, detail: Detail): string[] {
  const limit = limits.avatar[detail];
  const all = [...parts];
  const problems = all.flatMap(([name, { textures }]) =>
    textures.flatMap((texture) => [
      ...(texture.type === 'image/ktx2' ? [] : [`${name} has the texture "${texture.name}" as ${texture.type}, but it must be KTX2`]),
      ...(Math.max(...texture.size) <= limit.texture ? [] : [`${name} has the texture "${texture.name}" at ${texture.size.join(' × ')}, and the limit is ${limit.texture}`]),
    ]),
  );
  // What it holds has limits of its own, on top of those of the Avatar, so that an Outfit needs no room for it.
  for (const [name, { kind, meshes, kilobytes, textures }] of all) {
    if (kind !== 'held') continue;
    const [own, count] = [limits.held[detail], Object.values(meshes).reduce((sum, each) => sum + each, 0)];
    if (count > own.triangles) problems.push(`${name} has ${count} triangles, and the limit is ${own.triangles}`);
    if (kilobytes > own.kilobytes) problems.push(`${name} is ${Math.ceil(kilobytes)} kB, and the limit is ${own.kilobytes} kB`);
    const largest = Math.max(...textures.flatMap(({ size }) => size));
    if (largest > own.texture) problems.push(`${name} has a texture of ${largest}, and the limit is ${own.texture}`);
  }
  const of = (kind: PartRecord['kind']): (readonly [string, PartFacts] | null)[] => [...all.filter(([, facts]) => facts.kind === kind), null];
  // What is worn on the face never changes what else is drawn, so only the largest of each kind matters.
  const largest = (kind: PartRecord['kind'], size: (facts: PartFacts) => number) => of(kind).toSorted((a, b) => (b ? size(b[1]) : 0) - (a ? size(a[1]) : 0))[0];
  const triangles = ({ meshes }: PartFacts) => Object.values(meshes).reduce((sum, count) => sum + count, 0);
  const kilobytes = (facts: PartFacts) => facts.kilobytes;
  const FACE = ['beard', 'glasses', 'hearing'] as const;
  const [most, heaviest] = [triangles, kilobytes].map((size) => FACE.map((kind) => largest(kind, size)).filter((part) => part !== null && part !== undefined));
  const describe = (worn: readonly (readonly [string, PartFacts])[]) => worn.map(([name]) => name).join(', ');
  const wholes = of('body').flatMap((body) => (body ? of('hair').flatMap((hair) => of('outfit').map((outfit) => [body, hair, outfit].filter((part) => part !== null))) : []));
  for (const whole of wholes) {
    const [detailed, heavy] = [[...whole, ...most!], [...whole, ...heaviest!]];
    const count = Math.max(...[true, false].map((headwear) => assemble(detailed.map(([, facts]) => facts), headwear).triangles));
    const size = assemble(heavy.map(([, facts]) => facts)).kilobytes;
    if (count > limit.triangles) problems.push(`an Avatar of ${describe(detailed)} has ${count} triangles, and the limit is ${limit.triangles}`);
    if (size > limit.kilobytes) problems.push(`an Avatar of ${describe(heavy)} is ${Math.ceil(size)} kB, and the limit is ${limit.kilobytes} kB`);
  }
  return problems.map((problem) => `${detail}: ${problem}`);
}

/** Every part that has a source, a record or finished files. */
export function listParts(root: string): string[] {
  const folders = [`${root}/avatar/parts`, `${root}/avatar/built`].filter((folder) => existsSync(folder));
  const parts = folders.flatMap((folder) => readdirSync(folder, { withFileTypes: true }).filter((entry) => entry.isDirectory()));
  return [...new Set(parts.map(({ name }) => name))].toSorted();
}

export function readPartRecord(name: string, root: string): ReturnType<typeof parsePartRecord> {
  const path = `${root}/avatar/parts/${name}/model.json`;
  if (!existsSync(path)) return { problems: ['model.json: is missing, so its source, author and licence are unknown'] };
  return parsePartRecord(JSON.parse(readFileSync(path, 'utf8')));
}

export async function checkAvatar(io: NodeIO, root: string): Promise<string[]> {
  const problems: string[] = [];
  const records = new Map<string, PartRecord>();
  for (const name of listParts(root)) {
    const parsed = readPartRecord(name, root);
    if ('problems' in parsed) problems.push(...parsed.problems.map((problem) => `${name}: ${problem}`));
    else records.set(name, parsed.record);
  }
  const checked = await Promise.all(
    DETAILS.map(async (detail) => {
      const missing: string[] = [];
      const facts = new Map<string, PartFacts>();
      for (const [name, { kind }] of records) {
        const path = `${root}/avatar/built/${name}/${detail}.glb`;
        // oxlint-disable-next-line no-await-in-loop -- only a handful of files
        if (existsSync(path)) facts.set(name, await inspectPart(io, readFileSync(path), kind));
        else missing.push(`${name}: ${detail}.glb: is missing. Run pnpm avatar:build ${name}`);
      }
      return [...missing, ...findAvatarProblems(facts, detail)];
    }),
  );
  return [...problems, ...checked.flat()].map((problem) => `Avatar: ${problem}`);
}
