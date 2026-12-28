import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { NodeIO } from '@gltf-transform/core';
import limits from '../limits.json' with { type: 'json' };
import { checkAvatar } from './avatar-parts.ts';
import { DETAILS } from './details.ts';
import { createIO, inspectModel, type ModelFacts } from './inspect.ts';
import { parseRecord, type ModelRecord } from './record.ts';

export const PACKAGE = fileURLToPath(new URL('../', import.meta.url));

/** How far the visible shape may differ from the collision shape on any side, as a share of its length there. */
const COLLISION_TOLERANCE = 0.1;

const AXES = ['x', 'y', 'z'] as const;

/** Every folder in a folder, or none if it doesn't exist. */
function folders(path: string): string[] {
  if (!existsSync(path)) return [];
  return readdirSync(path, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => name)
    .toSorted();
}

/** Every model that has a source, a record or finished files. */
export function listModels(root = PACKAGE): string[] {
  return [...new Set([...folders(`${root}/models`), ...folders(`${root}/built`)])].toSorted();
}

export function readRecord(name: string, root = PACKAGE): ReturnType<typeof parseRecord> {
  const folder = `${root}/models/${name}`;
  if (!existsSync(`${folder}/model.json`)) {
    return { problems: ['model.json: is missing, so its source, author and licence are unknown'] };
  }
  let json: unknown;
  try {
    json = JSON.parse(readFileSync(`${folder}/model.json`, 'utf8'));
  } catch (error) {
    return { problems: [`model.json: is not valid JSON (${(error as Error).message})`] };
  }
  const parsed = parseRecord(json);
  if ('problems' in parsed) return parsed;
  return existsSync(`${folder}/${parsed.record.build}`) ? parsed : { problems: [`${parsed.record.build}: is missing`] };
}

/** Longest side of a small object, in metres. */
const SMALL = 1.25;

/** Compares one finished file with the size limits and with its collision shape. */
export function findFileProblems(facts: ModelFacts, record: ModelRecord, detail: (typeof DETAILS)[number]): string[] {
  const problems: string[] = [];
  const limit = limits[record.category][detail];
  if (facts.triangles > limit.triangles) problems.push(`has ${facts.triangles} triangles, and the limit is ${limit.triangles}`);
  if (facts.kilobytes > limit.kilobytes) problems.push(`is ${Math.ceil(facts.kilobytes)} kB, and the limit is ${limit.kilobytes} kB`);
  if (facts.textures.length === 0) problems.push('has no textures');
  for (const { name, type, size } of facts.textures) {
    if (type !== 'image/ktx2') problems.push(`has the texture "${name}" as ${type}, but it must be KTX2`);
    if (Math.max(...size) > limit.texture) problems.push(`has the texture "${name}" at ${size.join(' × ')}, and the limit is ${limit.texture}`);
  }
  AXES.forEach((axis, index) => {
    const side = record.collision.size[index]!;
    const gaps = [facts.min[index]! + side / 2, facts.max[index]! - side / 2];
    if (gaps.some((gap) => Math.abs(gap) > side * COLLISION_TOLERANCE)) {
      const reach = `${facts.min[index]!.toFixed(2)} to ${facts.max[index]!.toFixed(2)}`;
      problems.push(`reaches from ${reach} m along ${axis}, but its collision shape from ${-side / 2} to ${side / 2} m`);
    }
  });
  return problems;
}

async function findModelProblems(io: NodeIO, name: string, root: string): Promise<string[]> {
  const parsed = readRecord(name, root);
  const problems = 'problems' in parsed ? parsed.problems : [];
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) problems.push('its folder: must be lower case words joined by hyphens');
  if ('record' in parsed) {
    const longest = Math.max(...parsed.record.collision.size);
    if (parsed.record.category === 'small' && longest > SMALL) problems.push(`model.json: category: is small, but its longest side is ${longest} m, and the limit is ${SMALL} m`);
  }
  const files = await Promise.all(
    DETAILS.map(async (detail) => {
      const path = `${root}/built/${name}/${detail}.glb`;
      if (!existsSync(path)) return [`${detail}.glb: is missing. Run pnpm models:build ${name}`];
      if ('problems' in parsed) return [];
      const facts = await inspectModel(io, readFileSync(path));
      return findFileProblems(facts, parsed.record, detail).map((problem) => `${detail}.glb: ${problem}`);
    }),
  );
  return [...problems, ...files.flat()].map((problem) => `${name}: ${problem}`);
}

/** Checks every model, whether or not it has a record. */
export async function checkModels(root = PACKAGE): Promise<string[]> {
  const io = await createIO();
  return (await Promise.all([...listModels(root).map((name) => findModelProblems(io, name, root)), checkAvatar(io, root)])).flat();
}
