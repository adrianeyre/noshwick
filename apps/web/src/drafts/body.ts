import type { ModelShapes } from '@noshwick/levels';
import { placeObject, type LevelDraft, type ObjectSpec, type Quat, type Shape, type Vec3, WALL } from '@noshwick/simulation';
import { Matrix4, Quaternion, Vector3 } from 'three';
import { listItems, readDefinition, readItem, type ItemRef } from './draft.ts';

/** The simple shape that an item takes up, whether or not it also has a model. */
export interface Body {
  readonly shape: Shape;
  readonly size: Vec3;
  readonly position: Vec3;
  readonly rotation: Quat;
}

/** What is drawn for something without a size of its own. */
const MARKER: Vec3 = [1, 1, 1];

const finite = (value: unknown, otherwise = 0) => (typeof value === 'number' && Number.isFinite(value) ? value : otherwise);
/** Longer than nothing, so that a length that is still being typed can be drawn. */
const length = (value: unknown) => Math.max(0.1, finite(value, 1));

/** Works out what an item takes up. One with a setting that is still blank or wrong is drawn as well as it can be. */
export function bodyOf(draft: LevelDraft, ref: ItemRef, models: ModelShapes): Body | undefined {
  const item = readItem(draft, ref);
  if (!item) return undefined;
  const place = { kind: '', x: finite(item.x), z: finite(item.z), turn: finite(item.turn) };
  let spec: ObjectSpec;
  if (ref.list === 'placements') {
    const { shape, size } = readDefinition(draft, item['kind']) ?? { shape: 'box' as const, size: MARKER };
    spec = { ...place, shape, size, raised: Math.max(0, finite(item['raised'])), onItsSide: item['onItsSide'] === true };
  } else if (ref.list === 'scenery') {
    const [width = 1, height = 1, depth = 1] = models.get(String(item['kind']))?.size ?? MARKER;
    spec = { ...place, shape: 'box', size: [width, height, depth] };
  } else if ('length' in item) {
    spec = { ...place, shape: 'box', size: [length(item['length']), WALL.height, WALL.thickness] };
  } else {
    const size = length(item['size']);
    spec = { ...place, shape: 'sphere', size: [size, size, size] };
  }
  // A random turn is drawn as no turn, because the seed only chooses it when the Level is played.
  const { position, rotation } = placeObject(spec, () => 0);
  return { shape: spec.shape, size: spec.size, position, rotation };
}

export interface PlacedBody {
  readonly ref: ItemRef;
  readonly body: Body;
}

export function listBodies(draft: LevelDraft, models: ModelShapes): PlacedBody[] {
  return listItems(draft).flatMap((ref) => {
    const body = bodyOf(draft, ref, models);
    return body ? [{ ref, body }] : [];
  });
}

/** Turns a box one metre wide into the box around a body. */
export function boxMatrix({ size, position, rotation }: Body): Matrix4 {
  return new Matrix4().compose(new Vector3(...position), new Quaternion(...rotation), new Vector3(...size));
}
