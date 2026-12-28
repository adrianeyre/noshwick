import { readdirSync, readFileSync } from 'node:fs';
import { listModels, PACKAGE, readRecord } from './check.ts';
import { type ModelRecord, parsePartRecord, type PartRecord } from './record.ts';

/** Who made a model or a part of the Avatar, and what of other people's is in it. */
export type ModelCredit = Pick<ModelRecord, 'source' | 'author' | 'licence' | 'includes'> & {
  readonly name: string;
  /** Its folder in this package, which its own source is in. */
  readonly folder: 'models' | 'avatar/parts';
};

function toCredit(name: string, folder: ModelCredit['folder'], parsed: { record: ModelRecord | PartRecord } | { problems: string[] }): ModelCredit {
  if ('problems' in parsed) throw new Error(`${folder}/${name}: ${parsed.problems.join(', ')}`);
  const { source, author, licence, includes } = parsed.record;
  return { name, folder, source, author, licence, includes };
}

/** The credits of every model and every part of the Avatar, from their records. Throws if one can't be read. */
export function readModelCredits(root = PACKAGE): readonly ModelCredit[] {
  const parts = readdirSync(`${root}/avatar/parts`, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => name).toSorted();
  return [
    ...listModels(root).map((name) => toCredit(name, 'models', readRecord(name, root))),
    ...parts.map((name) => toCredit(name, 'avatar/parts', parsePartRecord(JSON.parse(readFileSync(`${root}/avatar/parts/${name}/model.json`, 'utf8'))))),
  ];
}
