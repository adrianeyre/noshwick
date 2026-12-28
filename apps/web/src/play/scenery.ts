import { type Detail, sceneryDetail } from '@noshwick/models';
import type { LevelFile, Vec3 } from '@noshwick/simulation';
import { Group, Matrix4, Quaternion, Vector3 } from 'three';
import type { LoadedModel } from '../models/load.ts';
import { chooseDetail, distanceTo, pixelsPerMetre } from './detail.ts';
import { addIdle, createClock } from './idle.ts';
import { addFading, DetailLayers, shareGeometry } from './layers.ts';
import type { Frame } from './objects.ts';

type Placed = LevelFile['layout']['scenery'][number];

const UP = new Vector3(0, 1, 0);
const SIZE = new Vector3(1, 1, 1);

interface Batch {
  readonly layers: DetailLayers;
  readonly size: Vec3;
  readonly places: readonly { readonly x: number; readonly z: number; readonly matrix: Matrix4 }[];
}

/** Draws what stands beyond the edge of a Level, one batch for each kind. It isn't part of the game. */
export class SceneryBatches {
  readonly group = new Group();
  readonly kinds: readonly string[];
  readonly #placed: readonly Placed[];
  readonly #still: boolean;
  readonly #clock = createClock();
  readonly #batches = new Map<string, Batch>();

  /** `still` leaves out idle movement, for players who prefer less motion. */
  constructor(placed: readonly Placed[], still: boolean) {
    this.#placed = placed;
    this.#still = still;
    this.kinds = [...new Set(placed.map(({ kind }) => kind))];
  }

  /** Draws a kind once any of its models is ready. */
  show(kind: string, detail: Detail, model: LoadedModel): void {
    const batch = this.#batches.get(kind) ?? this.#create(kind, model);
    if (batch.layers.has(detail)) return;
    const material = model.material.clone();
    material.onBeforeCompile = (shader) => {
      addIdle(shader, model.idle, model.tall, this.#clock);
      addFading(shader);
    };
    material.customProgramCacheKey = () => `moves: ${model.idle}`;
    batch.layers.add(detail, shareGeometry(model), material);
  }

  draw({ eye, height, quality, seconds, elapsed }: Pick<Frame, 'eye' | 'height' | 'quality' | 'seconds' | 'elapsed'>): void {
    if (!this.#still) this.#clock.value += seconds;
    const best = sceneryDetail(quality);
    for (const { layers, places, size } of this.#batches.values()) {
      layers.begin(elapsed);
      places.forEach(({ x, z, matrix }, instance) => {
        const pixels = pixelsPerMetre(distanceTo(eye, x, size[1] / 2, z, size), height);
        layers.place(instance, matrix, chooseDetail(pixels, layers.detailOf(instance), best));
      });
      layers.end();
    }
  }

  /** Frees everything but the models' shapes and textures, which other games may still use. */
  dispose(): void {
    for (const { layers } of this.#batches.values()) layers.dispose();
  }

  #create(kind: string, { size }: LoadedModel): Batch {
    const places = this.#placed
      .filter((each) => each.kind === kind)
      .map(({ x, z, turn }) => {
        const rotation = new Quaternion().setFromAxisAngle(UP, (turn * Math.PI) / 180);
        return { x, z, matrix: new Matrix4().compose(new Vector3(x, size[1] / 2, z), rotation, SIZE) };
      });
    const batch = { layers: new DetailLayers(this.group, places.length), size, places };
    this.#batches.set(kind, batch);
    return batch;
  }
}
