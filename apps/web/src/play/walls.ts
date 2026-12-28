import { chooseSymbols, type KeySymbol, type Obstacle, type SimulationState, WALL } from '@noshwick/simulation';
import { type BufferGeometry, Color, type ColorRepresentation, Group, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { smoothingShare } from './view.ts';

type Wall = Extract<Obstacle, { type: 'wall' }>;
type Gate = Extract<Obstacle, { type: 'gate' }>;

/** One rounded block, in metres along the wall from its middle, up from the ground, and across. */
export interface Block {
  readonly at: readonly [along: number, up: number, across: number];
  readonly size: readonly [length: number, height: number, thickness: number];
  readonly colour: ColorRepresentation;
}

const STONES = ['#b9b0a6', '#a79f97', '#c7beb0', '#9d978f', '#b3a899'] as const;
const COPING = '#d8d0c2';
const POST = '#8a5a36';
const RAIL = '#b07a4a';
const PLANKS = ['#a86f42', '#b67d4e', '#9b6239'] as const;
const IRON = '#4a4552';
/** Seconds in which most of a gate sinks into the ground. */
const OPENING = 0.18;

/** Picks from a list so that neighbours differ, and the same every time. */
const pick = <Item>(items: readonly Item[], index: number) => items[(index * 7 + Math.floor(index / 3)) % items.length]!;

/** Two courses of stones with a coping on top. The joints of one course are above the middles of the other's stones. */
function buildStone(length: number): Block[] {
  const top = 0.14;
  const course = (WALL.height - top) / 2;
  const count = Math.max(1, Math.round(length / 0.75));
  const each = length / count;
  const blocks: Block[] = [];
  for (let index = 0; index < count; index += 1) {
    const along = (index + 0.5) * each - length / 2;
    blocks.push({ at: [along, course / 2, 0], size: [each - 0.02, course, WALL.thickness - 0.06], colour: pick(STONES, index) });
  }
  for (let index = 0; index <= count; index += 1) {
    const from = Math.max(0, (index - 0.5) * each);
    const to = Math.min(length, (index + 0.5) * each);
    blocks.push({ at: [(from + to) / 2 - length / 2, course * 1.5, 0], size: [to - from - 0.02, course, WALL.thickness - 0.06], colour: pick(STONES, index + 2) });
  }
  const slabs = Math.max(1, Math.round(length / 1.1));
  for (let index = 0; index < slabs; index += 1) {
    blocks.push({ at: [((index + 0.5) * length) / slabs - length / 2, WALL.height - top / 2, 0], size: [length / slabs - 0.015, top, WALL.thickness], colour: COPING });
  }
  return blocks;
}

/** Posts with two rails between them. */
function buildFence(length: number): Block[] {
  const post = 0.2;
  const gaps = Math.max(1, Math.round((length - post) / 1.6));
  const step = (length - post) / gaps;
  const posts = Array.from({ length: gaps + 1 }, (_, index): Block => ({ at: [index * step - (length - post) / 2, WALL.height / 2, 0], size: [post, WALL.height, post], colour: POST }));
  const rails = [0.3, 0.62].map((up): Block => ({ at: [0, up, 0], size: [length - 0.04, 0.13, 0.09], colour: RAIL }));
  return [...posts, ...rails];
}

/** Planks held by two iron bands, so that it looks like something that opens. */
function buildGate(length: number): Block[] {
  const count = Math.max(2, Math.round(length / 0.34));
  const each = length / count;
  const planks = Array.from({ length: count }, (_, index): Block => {
    const height = WALL.height - (index % 2) * 0.07;
    return { at: [(index + 0.5) * each - length / 2, height / 2, 0], size: [each - 0.02, height, 0.16], colour: pick(PLANKS, index) };
  });
  const bands = [0.2, 0.56].map((up): Block => ({ at: [0, up, 0], size: [length, 0.1, 0.24], colour: IRON }));
  const posts = [-1, 1].map((side): Block => ({ at: [side * (length / 2 - 0.13), WALL.height / 2, 0], size: [0.26, WALL.height, WALL.thickness], colour: IRON }));
  return [...planks, ...bands, ...posts];
}

/** What a wall is built of. The blocks fill exactly the space that stops the hole. */
export function buildWall(item: Wall | Gate): readonly Block[] {
  if (item.type === 'gate') return buildGate(item.length);
  return item.look === 'fence' ? buildFence(item.length) : buildStone(item.length);
}

const UP = new Vector3(0, 1, 0);

interface DrawnGate {
  /** Its place in the Level's list of obstacles. */
  readonly index: number;
  readonly mesh: InstancedMesh;
  /** From 0 when it is shut to 1 when it is open. */
  open: number;
}

export interface GatePlace {
  readonly index: number;
  readonly symbol: KeySymbol;
  readonly x: number;
  readonly z: number;
}

/** Draws the walls and gates of a Level. A gate sinks into the ground when it opens. */
export class WallMeshes {
  readonly group = new Group();
  /** Where every gate is, for its symbol. */
  readonly gates: readonly GatePlace[];
  readonly #geometry: BufferGeometry = new RoundedBoxGeometry(1, 1, 1, 2, 0.09);
  readonly #material = new MeshStandardMaterial({ roughness: 0.85 });
  readonly #drawn: readonly DrawnGate[];
  readonly #meshes: InstancedMesh[] = [];

  constructor(obstacles: readonly Obstacle[]) {
    const walls = obstacles.filter((item) => item.type === 'wall');
    if (walls.length > 0) this.#add(walls);
    const symbols = chooseSymbols(obstacles);
    const gates = obstacles.flatMap((item, index) => (item.type === 'gate' ? [{ item, index }] : []));
    this.gates = gates.map(({ item: { x, z, key }, index }) => ({ index, x, z, symbol: symbols.get(key)! }));
    this.#drawn = gates.map(({ item, index }) => ({ index, mesh: this.#add([item]), open: 0 }));
  }

  draw({ gates }: SimulationState, seconds: number): void {
    for (const drawn of this.#drawn) {
      const isOpen = gates.find(({ index }) => index === drawn.index)?.isOpen ?? false;
      // Only opening takes time. Starting the Level again shuts it at once.
      drawn.open = isOpen ? drawn.open + (1 - drawn.open) * smoothingShare(seconds, OPENING) : 0;
      drawn.mesh.position.y = -drawn.open * (WALL.height + 0.1);
      drawn.mesh.visible = drawn.open < 0.99;
    }
  }

  dispose(): void {
    for (const mesh of this.#meshes) mesh.dispose();
    this.#geometry.dispose();
    this.#material.dispose();
  }

  #add(items: readonly (Wall | Gate)[]): InstancedMesh {
    const blocks = items.flatMap((item) => buildWall(item).map((block) => ({ item, block })));
    const mesh = new InstancedMesh(this.#geometry, this.#material, blocks.length);
    const turned = new Quaternion();
    const place = new Vector3();
    const matrix = new Matrix4();
    const colour = new Color();
    blocks.forEach(({ item, block: { at, size, colour: tint } }, index) => {
      turned.setFromAxisAngle(UP, (item.turn * Math.PI) / 180);
      place.set(...at).applyQuaternion(turned);
      mesh.setMatrixAt(index, matrix.compose(place.set(place.x + item.x, place.y, place.z + item.z), turned, new Vector3(...size)));
      mesh.setColorAt(index, colour.set(tint));
    });
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    // Its blocks are all over the Level, so its own bounds say nothing useful.
    mesh.frustumCulled = false;
    this.#meshes.push(mesh);
    this.group.add(mesh);
    return mesh;
  }
}
