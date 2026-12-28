import { GHOST } from '@noshwick/levels/worlds';
import type { Detail } from '@noshwick/models';
import type { GhostState, LevelFile, ObjectState, Vec3 } from '@noshwick/simulation';
import { CapsuleGeometry, DynamicDrawUsage, Group, InstancedMesh, Matrix4, MeshBasicMaterial, MeshStandardMaterial, Quaternion, RingGeometry, Vector3 } from 'three';
import type { LoadedModel } from '../models/load.ts';
import { chooseDetail, distanceTo, pixelsPerMetre } from './detail.ts';
import { addFading, DetailLayers, shareGeometry } from './layers.ts';
import type { Frame } from './objects.ts';
import { hidesHole, holeBetween, smoothingShare } from './view.ts';

/** What stands in for a ghost until its model has arrived. */
const STAND_IN: Vec3 = [1, 1.5, 1];
/** Metres from the floor to a ghost with nothing to do, and from the top of a piece to the ghost that has it. */
const FLOATS_AT = 0.5;
const ABOVE = 0.15;
/** A ghost beside something very tall stays where a player can see it. */
const HIGHEST = 3.4;
/** How far a ghost bobs, in metres, and how often each second. */
const BOB = 0.12;
const BOBS = 0.45;
/** Seconds in which a ghost rises, sinks and turns. */
const RISING = 0.45;
const TURNING = 0.25;
/** Metres in a step below which a ghost faces the player instead of where it goes. */
const STANDS = 0.004;
/** How solid a ghost is, which is less when it hides the hole. */
const SOLID = 0.94;
const FADED = 0.25;
const FADE_SECONDS = 0.15;
/** The ring that glows round a piece which is about to move: its width in metres and its height above the floor. */
const RING = 0.22;
const RING_HEIGHT = 0.03;
const PULSES = 1.4;

const matrix = new Matrix4();
const position = new Vector3();
const rotation = new Quaternion();
const UP = new Vector3(0, 1, 0);
const SIZE = new Vector3(1, 1, 1);
const scale = new Vector3();

/** How high above the floor a ghost floats, by the piece that it has. */
export function floatsAt({ phase }: Pick<GhostState, 'phase'>, piece: Pick<ObjectState, 'position' | 'spec'> | undefined): number {
  if (!piece || phase === 'resting') return FLOATS_AT;
  return Math.min(HIGHEST, piece.position[1] + piece.spec.size[1] / 2 + ABOVE);
}

/** The places in the Level's list of the pieces that ghosts are about to move. They glow and tremble. */
export function findHaunted(ghosts: readonly GhostState[]): ReadonlySet<number> {
  return new Set(ghosts.flatMap(({ phase, object }) => (phase === 'warning' && object !== null ? [object] : [])));
}

/** Draws the ghosts that move furniture, and a glowing ring round each piece that is about to move. Where they are comes from the simulation. */
export class Ghosts {
  readonly group = new Group();
  readonly parts: readonly string[];
  readonly #count: number;
  readonly #still: boolean;
  readonly #layers: DetailLayers;
  readonly #rings: InstancedMesh;
  readonly #heights: Float32Array;
  readonly #turns: Float32Array;
  readonly #solidity: Float32Array;
  #size = STAND_IN;
  #time = 0;

  /** `still` leaves out the bobbing and the pulses, for players who prefer less motion. */
  constructor({ mechanics }: Pick<LevelFile, 'mechanics'>, still: boolean) {
    this.#count = mechanics.reduce((sum, mechanic) => sum + (mechanic.type === 'haunt' ? mechanic.ghosts : 0), 0);
    this.parts = this.#count > 0 ? [GHOST] : [];
    this.#still = still;
    this.#heights = new Float32Array(this.#count).fill(FLOATS_AT);
    this.#turns = new Float32Array(this.#count);
    this.#solidity = new Float32Array(this.#count).fill(SOLID);
    this.#layers = new DetailLayers(this.group, Math.max(1, this.#count));
    const material = new MeshStandardMaterial({ color: '#e9f1f2', roughness: 0.8 });
    material.onBeforeCompile = addFading;
    this.#layers.add('simple', new CapsuleGeometry(STAND_IN[0] / 2, STAND_IN[1] - STAND_IN[0], 6, 16), material);
    // Pale with a dark edge below it would need two rings, but every floor of a house is darker than this one.
    this.#rings = new InstancedMesh(new RingGeometry(1, 1 + RING, 48).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#fff6c9', transparent: true, opacity: 0.92, depthWrite: false }), Math.max(1, this.#count));
    this.#rings.instanceMatrix.setUsage(DynamicDrawUsage);
    this.#rings.frustumCulled = false;
    this.#rings.count = 0;
    this.group.add(this.#rings);
  }

  show(_part: string, detail: Detail, model: LoadedModel): void {
    if (this.#layers.has(detail)) return;
    this.#size = model.size;
    const material = model.material.clone();
    material.onBeforeCompile = addFading;
    material.customProgramCacheKey = () => 'ghost';
    this.#layers.add(detail, shareGeometry(model), material);
  }

  draw({ state, between, eye, height, quality, seconds, elapsed }: Frame): void {
    if (this.#count === 0) return;
    if (!this.#still) this.#time += seconds;
    const { ghosts, objects, hole, previousHole } = state;
    const drawn = holeBetween(previousHole, hole, between);
    let rings = 0;
    this.#layers.begin(elapsed);
    ghosts.forEach((ghost, index) => {
      const piece = ghost.object === null ? undefined : objects[ghost.object];
      this.#heights[index]! += (floatsAt(ghost, piece) - this.#heights[index]!) * smoothingShare(seconds, RISING);
      const [stepX, stepZ] = [ghost.x - ghost.previous.x, ghost.z - ghost.previous.z];
      const wanted = Math.hypot(stepX, stepZ) > STANDS ? Math.atan2(stepX, stepZ) : 0;
      const off = wanted - this.#turns[index]!;
      this.#turns[index]! += Math.atan2(Math.sin(off), Math.cos(off)) * smoothingShare(seconds, TURNING);

      const bob = BOB * Math.sin((this.#time * BOBS + index * 0.37) * 2 * Math.PI);
      position.set(ghost.previous.x + stepX * between, this.#heights[index]! + bob + this.#size[1] / 2, ghost.previous.z + stepZ * between);
      rotation.setFromAxisAngle(UP, this.#turns[index]!);
      const isInTheWay = hidesHole({ phase: 'standing', position: position.toArray(), rotation: rotation.toArray(), spec: { size: this.#size } }, eye, drawn);
      this.#solidity[index]! += ((isInTheWay ? FADED : SOLID) - this.#solidity[index]!) * smoothingShare(elapsed, FADE_SECONDS);
      const pixels = pixelsPerMetre(distanceTo(eye, position.x, position.y, position.z, this.#size), height);
      this.#layers.place(index, matrix.compose(position, rotation, SIZE), chooseDetail(pixels, this.#layers.detailOf(index), quality), this.#solidity[index]);

      if (ghost.phase !== 'warning' || !piece) return;
      const { position: [x, , z], spec: { size: [width, , depth] } } = piece;
      const reach = (Math.hypot(width, depth) / 2) * (1.05 + 0.06 * Math.sin(this.#time * PULSES * 2 * Math.PI));
      this.#rings.setMatrixAt(rings, matrix.compose(position.set(x, RING_HEIGHT, z), rotation.identity(), scale.set(reach, 1, reach)));
      rings += 1;
    });
    this.#layers.end();
    this.#rings.count = rings;
    this.#rings.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.#layers.dispose();
    this.#rings.geometry.dispose();
    (this.#rings.material as MeshBasicMaterial).dispose();
    this.#rings.dispose();
  }
}
