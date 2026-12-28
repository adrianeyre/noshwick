import type { Detail, ModelRecord } from '@noshwick/models';
import { findModelFile } from './files.ts';

const records = import.meta.glob<ModelRecord>('../../../../packages/models/models/*/model.json', { eager: true, import: 'default' });

export interface Model {
  /** The kind of object, as Level files write it, such as "apple tree". */
  readonly kind: string;
  readonly record: ModelRecord;
  readonly urls: Readonly<Record<Detail, string>>;
}

function find(kind: string, detail: Detail): string {
  const file = findModelFile(kind, detail);
  if (!file) throw new Error(`The model of "${kind}" has no ${detail} level of detail`);
  return file.url;
}

/** Every finished model, by kind. */
export const models: ReadonlyMap<string, Model> = new Map(
  Object.entries(records).map(([path, record]) => {
    const kind = path.split('/').at(-2)!.replaceAll('-', ' ');
    return [kind, { kind, record, urls: { high: find(kind, 'high'), medium: find(kind, 'medium'), low: find(kind, 'low') } }];
  }),
);

/** Whether a kind in a Level has a model that fits the shape that physics uses for it there. */
export function hasModel({ kind, shape, size }: { kind: string; shape: string; size: readonly number[] }): boolean {
  const collision = models.get(kind)?.record.collision;
  return collision !== undefined && collision.shape === shape && collision.size.every((side, axis) => side === size[axis]);
}
