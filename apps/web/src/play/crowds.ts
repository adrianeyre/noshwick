import type { LevelFile, Vec3 } from '@noshwick/simulation';
import { CapsuleGeometry, Group, Matrix4, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import type { Detail } from '@noshwick/models';
import type { LoadedModel } from '../models/load.ts';
import { chooseDetail, distanceTo, pixelsPerMetre } from './detail.ts';
import { addIdle, createClock } from './idle.ts';
import { addFading, DetailLayers, shareGeometry } from './layers.ts';
import type { Frame } from './objects.ts';
import { poseBetween } from './view.ts';

/** What stands in for a person until their model has arrived. */
const STAND_IN: Vec3 = [0.6, 1.3, 0.5];
const STAND_IN_COLOURS = ['#4f9dde', '#f07a1c', '#74b13f', '#f09a92'];

const matrix = new Matrix4();
const position = new Vector3();
const rotation = new Quaternion();
const SIZE = new Vector3(1, 1, 1);

interface Batch {
  readonly layers: DetailLayers;
  size: Vec3;
}

/** The settings of a Level's bell, if it has one. */
export function findBell({ mechanics }: Pick<LevelFile, 'mechanics'>) {
  return mechanics.find((mechanic) => mechanic.type === 'bell');
}

/** Draws the people that a bell lets out, one batch for each of their models. Where they are comes from the simulation. */
export class CrowdBatches {
  readonly group = new Group();
  readonly kinds: readonly string[];
  readonly #batches = new Map<string, Batch>();
  readonly #still: boolean;
  readonly #clock = createClock();
  readonly #speed: number;

  /** `still` lets people glide instead of swinging their arms and legs, for players who prefer less motion. */
  constructor(level: Pick<LevelFile, 'mechanics'>, still: boolean) {
    const bell = findBell(level);
    const most = (bell?.crowds ?? []).reduce((sum, { size }) => sum + size, 0);
    this.#still = still;
    this.#speed = bell?.speed ?? 0;
    this.kinds = [...new Set(bell?.people)];
    this.kinds.forEach((kind, index) => {
      const layers = new DetailLayers(this.group, most);
      const [width, height] = STAND_IN;
      const material = new MeshStandardMaterial({ color: STAND_IN_COLOURS[index % STAND_IN_COLOURS.length]!, roughness: 0.8 });
      material.onBeforeCompile = addFading;
      layers.add('simple', new CapsuleGeometry(width / 2, height - width, 6, 16), material);
      this.#batches.set(kind, { layers, size: STAND_IN });
    });
  }

  show(kind: string, detail: Detail, model: LoadedModel): void {
    const batch = this.#batches.get(kind);
    if (!batch || batch.layers.has(detail)) return;
    batch.size = model.size;
    const material = model.material.clone();
    material.onBeforeCompile = (shader) => {
      addIdle(shader, model.idle, model.tall, this.#clock, this.#speed);
      addFading(shader);
    };
    material.customProgramCacheKey = () => `moves: ${model.idle}`;
    batch.layers.add(detail, shareGeometry(model), material);
  }

  draw({ state: { people }, between, eye, height, quality, seconds, elapsed }: Frame): void {
    if (!this.#still) this.#clock.value += seconds;
    for (const [kind, { layers, size }] of this.#batches) {
      layers.begin(elapsed);
      const out = new Set<number>();
      for (const person of people) {
        if (person.kind !== kind) continue;
        out.add(person.id);
        poseBetween(person.previous, person, between, position, rotation);
        position.y += size[1] / 2;
        const pixels = pixelsPerMetre(distanceTo(eye, position.x, position.y, position.z, size), height);
        layers.place(person.id, matrix.compose(position, rotation, SIZE), chooseDetail(pixels, layers.detailOf(person.id), quality), person.solidity);
      }
      layers.keepOnly(out);
      layers.end();
    }
  }

  dispose(): void {
    for (const { layers } of this.#batches.values()) layers.dispose();
  }
}
