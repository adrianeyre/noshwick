import { readdirSync, readFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LevelError, type LevelFile, type LevelSpec } from '@noshwick/simulation';
import { checkLevel, type ModelShapes } from './check.ts';
import { CHALLENGES, nameChallenge, varyLevel, type Challenge } from './daily.ts';

const PACKAGE = new URL('../', import.meta.url);
const MODELS = new URL('../../models/models/', import.meta.url);

/** The path of every Level file in the repository. */
export function findLevelFiles(): string[] {
  return ['examples/', 'worlds/'].flatMap((folder) => {
    const url = new URL(folder, PACKAGE);
    return readdirSync(url, { encoding: 'utf8', recursive: true })
      .filter((file) => file.endsWith('.json'))
      .toSorted()
      .map((file) => fileURLToPath(new URL(file, url)));
  });
}

let shapes: ModelShapes | undefined;

/** The collision shape of every model in the repository. */
export function readModelShapes(): ModelShapes {
  shapes ??= new Map(
    readdirSync(MODELS).filter((name) => !name.startsWith('.')).map((name) => {
      const { collision } = JSON.parse(readFileSync(new URL(`${name}/model.json`, MODELS), 'utf8')) as { collision: { shape: string; size: number[] } };
      return [name.replaceAll('-', ' '), collision];
    }),
  );
  return shapes;
}

interface ReadLevel {
  readonly file: LevelFile;
  readonly level: LevelSpec;
}

function readJson(path: string): unknown {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    if (error instanceof SyntaxError) throw new LevelError([{ path: [], message: `is not valid JSON (${error.message})` }]);
    throw error;
  }
}

function check(json: unknown): ReadLevel {
  const { problems, file, level } = checkLevel(json, readModelShapes());
  if (!file || !level || problems.length > 0) throw new LevelError(problems);
  return { file, level };
}

/** Where the file of a challenge's Level is. */
export function findChallengeFile({ level }: Challenge): string {
  return fileURLToPath(new URL(`worlds/${level}.json`, PACKAGE));
}

/** Reads the Level that a Daily Challenge plays, and puts it through the same checks as a Level file. */
export function readChallenge(challenge: Challenge): ReadLevel {
  return check(varyLevel(readJson(findChallengeFile(challenge)) as object, challenge));
}

/** The variation with a name such as "daily/city-5-bench", if there is one. */
export function findVariation(name: string): Challenge | undefined {
  return CHALLENGES.find((challenge) => challenge.changes && nameChallenge(challenge) === name);
}

/** Reads a Level file and puts it through every check except the Bot. Throws a LevelError unless it passes. */
export function readLevel(path: string): ReadLevel {
  const { file, level } = check(readJson(path));

  const folder = basename(dirname(path)).replaceAll('-', ' ');
  if (basename(dirname(dirname(path))) === 'worlds' && file.world !== folder) {
    throw new LevelError([{ path: ['world'], message: `is "${file.world}", but the file is in the folder of "${folder}"` }]);
  }
  return { file, level };
}
