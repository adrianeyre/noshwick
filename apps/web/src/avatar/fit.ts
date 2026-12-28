import type { Place, Rig, Spring } from '@noshwick/models';
import { Color, Quaternion, Vector3 } from 'three';
import type { AvatarLook } from './appearance.ts';

/** One mesh of a finished part, in metres. */
export interface PartMesh {
  readonly name: string;
  readonly position: Float32Array;
  readonly normal: Float32Array;
  readonly uv: Float32Array;
  readonly joints: Uint8Array;
  readonly weights: Float32Array;
  readonly zone: Uint8Array;
  readonly index: Uint32Array;
  /** How far each point moves for "shape:round", "face:soft", "expression:smile" and so on. */
  readonly keys: ReadonlyMap<string, Float32Array>;
}

export interface Part {
  readonly rig: Rig;
  readonly meshes: readonly PartMesh[];
}

/** A part in the chosen body shape and colours, ready to draw as one mesh. */
export interface FittedPart {
  readonly position: Float32Array;
  readonly normal: Float32Array;
  readonly uv: Float32Array;
  readonly joints: Uint8Array;
  readonly weights: Float32Array;
  readonly colour: Float32Array;
  readonly index: Uint32Array;
  /** How far each point and its normal move for each expression. */
  readonly expressions: readonly { readonly name: string; readonly position: Float32Array; readonly normal: Float32Array }[];
}

export interface FittedBone {
  readonly name: string;
  readonly parent: string | null;
  readonly at: Place;
  readonly spring?: Spring;
  /** Where the last bone of a chain ends. */
  readonly tip?: Place;
}

/** Brightness of the light grey that tinted surfaces are baked in, so that a tint gives exactly its own colour. */
const NEUTRAL = new Color('#e6e6e6').r;

const from = new Vector3();
const to = new Vector3();
const turned = new Vector3();
const turn = new Quaternion();

/** Numbers for the points that share a place, such as the two sides of a seam in the texture. */
function weld({ position }: PartMesh): Uint32Array {
  const numbers = new Map<string, number>();
  return Uint32Array.from({ length: position.length / 3 }, (_, point) => {
    const place = [0, 1, 2].map((axis) => Math.round(position[point * 3 + axis]! * 5000)).join();
    const number = numbers.get(place) ?? numbers.size;
    numbers.set(place, number);
    return number;
  });
}

/** Which way the surface faces around each shared place. */
function facings(position: Float32Array, index: Uint32Array, welded: Uint32Array): Float32Array {
  const sums = new Float32Array(position.length);
  for (let corner = 0; corner < index.length; corner += 3) {
    const [a, b, c] = [index[corner]! * 3, index[corner + 1]! * 3, index[corner + 2]! * 3];
    from.set(position[b]! - position[a]!, position[b + 1]! - position[a + 1]!, position[b + 2]! - position[a + 2]!);
    to.set(position[c]! - position[a]!, position[c + 1]! - position[a + 1]!, position[c + 2]! - position[a + 2]!);
    from.cross(to);
    for (const point of [a, b, c]) {
      const place = welded[point / 3]! * 3;
      sums[place]! += from.x;
      sums[place + 1]! += from.y;
      sums[place + 2]! += from.z;
    }
  }
  return sums;
}

/** Turns each normal by as much as the surface under it turned, which keeps its hard edges hard. */
function turnNormals(normal: Float32Array, welded: Uint32Array, before: Float32Array, after: Float32Array): Float32Array {
  const result = new Float32Array(normal.length);
  for (let point = 0; point < welded.length; point += 1) {
    const place = welded[point]! * 3;
    from.fromArray(before, place);
    to.fromArray(after, place);
    turned.fromArray(normal, point * 3);
    if (from.lengthSq() > 0 && to.lengthSq() > 0) turned.applyQuaternion(turn.setFromUnitVectors(from.normalize(), to.normalize()));
    turned.toArray(result, point * 3);
  }
  return result;
}

function add(position: Float32Array, moves: readonly (Float32Array | undefined)[]): Float32Array {
  const result = position.slice();
  for (const move of moves) if (move) for (let index = 0; index < result.length; index += 1) result[index]! += move[index]!;
  return result;
}

/** Gives one mesh its body shape and face, and works out how its normals follow each expression. */
function fitMesh(mesh: PartMesh, variants: readonly string[], expressions: readonly string[]) {
  const welded = weld(mesh);
  const moves = variants.map((variant) => mesh.keys.get(variant));
  const before = facings(mesh.position, mesh.index, welded);
  const position = add(mesh.position, moves);
  const after = facings(position, mesh.index, welded);
  const normal = moves.some(Boolean) ? turnNormals(mesh.normal, welded, before, after) : mesh.normal;
  return {
    position,
    normal,
    expressions: expressions.map((name) => {
      const move = mesh.keys.get(`expression:${name}`);
      if (!move) return { name, position: new Float32Array(position.length), normal: new Float32Array(position.length) };
      const moved = turnNormals(normal, welded, after, facings(add(position, [move]), mesh.index, welded));
      return { name, position: move, normal: moved.map((value, index) => value - normal[index]!) };
    }),
  };
}

function join<Numbers extends Float32Array | Uint8Array>(empty: new (length: number) => Numbers, lists: readonly Numbers[]): Numbers {
  const result = new empty(lists.reduce((sum, list) => sum + list.length, 0));
  let start = 0;
  for (const list of lists) {
    result.set(list, start);
    start += list.length;
  }
  return result;
}

/** One colour for each point, from the zone that it is in. */
function paint(zone: Uint8Array, zones: readonly string[], tints: Readonly<Record<string, string>>): Float32Array {
  const colours = zones.map((name) => (tints[name] === undefined ? [1, 1, 1] : new Color(tints[name]).toArray().map((value) => value / NEUTRAL)));
  const result = new Float32Array(zone.length * 3);
  zone.forEach((number, point) => result.set(colours[number]!, point * 3));
  return result;
}

/** The variants of a part to add to its average shape. */
function variantsOf({ shape, face }: Pick<AvatarLook, 'shape' | 'face'>, covered: boolean): string[] {
  return [`shape:${shape}`, `face:${face}`, ...(covered ? ['fit:covered'] : [])];
}

/** Joins the wanted meshes of a part into one, or returns null if none is wanted. */
export function fitPart(
  { meshes, rig }: Part,
  wanted: (name: string) => boolean,
  look: Pick<AvatarLook, 'shape' | 'face'>,
  tints: Readonly<Record<string, string>>,
  covered = false,
): FittedPart | null {
  const shown = meshes.filter(({ name }) => wanted(name));
  if (shown.length === 0) return null;
  const expressions = rig.expressions ?? [];
  const fitted = shown.map((mesh) => fitMesh(mesh, variantsOf(look, covered), expressions));
  let points = 0;
  const index = shown.flatMap((mesh) => {
    const start = points;
    points += mesh.position.length / 3;
    return [mesh.index.map((point) => point + start)];
  });
  const joined = new Uint32Array(index.reduce((sum, list) => sum + list.length, 0));
  index.reduce((start, list) => (joined.set(list, start), start + list.length), 0);
  return {
    position: join(Float32Array, fitted.map(({ position }) => position)),
    normal: join(Float32Array, fitted.map(({ normal }) => normal)),
    uv: join(Float32Array, shown.map(({ uv }) => uv)),
    joints: join(Uint8Array, shown.map(({ joints }) => joints)),
    weights: join(Float32Array, shown.map(({ weights }) => weights)),
    colour: paint(join(Uint8Array, shown.map(({ zone }) => zone)), rig.zones, tints),
    index: joined,
    expressions: expressions.map((name, number) => ({
      name,
      position: join(Float32Array, fitted.map((mesh) => mesh.expressions[number]!.position)),
      normal: join(Float32Array, fitted.map((mesh) => mesh.expressions[number]!.normal)),
    })),
  };
}

/** The bones of a part, moved to fit a body shape. */
export function fitBones({ bones, shapes }: Rig, shape: string): FittedBone[] {
  const places = shapes[shape];
  return bones.map(({ name, parent, at, spring }, index) => {
    const moved = places?.[index];
    const tip = moved?.tip ?? spring?.tip;
    return { name, parent, at: moved?.at ?? at, ...(spring && { spring }), ...(tip && { tip }) };
  });
}

/** Where the points of a mesh are in a body shape, without anything else. */
export function shapedPosition(mesh: PartMesh, shape: string): Float32Array {
  return add(mesh.position, [mesh.keys.get(`shape:${shape}`)]);
}
