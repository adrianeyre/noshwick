import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { packWorlds } from './pack.ts';
import { ASSET_FOLDERS, type Assets, type DrawnLevel } from './worlds.ts';

const REPOSITORY = fileURLToPath(new URL('../../../', import.meta.url));

function isAsset(path: string): boolean {
  return path.endsWith('.glb') || path.endsWith('.json');
}

function collect(sizes: readonly (readonly [path: string, bytes: number])[], read: (path: string) => string): Assets {
  const bytes = new Map(sizes.filter(([path]) => isAsset(path)));
  const levels = new Map([...bytes.keys()].filter((path) => path.endsWith('.json')).map((path) => [path, JSON.parse(read(path)) as DrawnLevel]));
  return { bytes, levels, packs: new Map([...packWorlds(levels)].map(([world, pack]) => [world, pack.length])) };
}

/** The assets as they are on the disk. */
export function readAssets(root = REPOSITORY): Assets {
  const files = ASSET_FOLDERS.flatMap((folder) =>
    readdirSync(`${root}/${folder}`, { encoding: 'utf8', recursive: true }).map((file) => `${folder}/${file.replaceAll('\\', '/')}`),
  );
  return collect(
    files.filter(isAsset).map((path) => [path, statSync(`${root}/${path}`).size]),
    (path) => readFileSync(`${root}/${path}`, 'utf8'),
  );
}

/** The assets of an earlier commit, without checking it out. Throws if this clone doesn't have the commit. */
export function readAssetsAt(commit: string, root = REPOSITORY): Assets {
  const git = (...values: string[]) => execFileSync('git', values, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
  // Each line is "<mode> blob <hash> <bytes>\t<path>".
  const lines = git('ls-tree', '-r', '-l', '-z', '--end-of-options', commit, '--', ...ASSET_FOLDERS).split('\0').filter(Boolean);
  return collect(
    lines.map((line) => {
      const [facts = '', path = ''] = line.split('\t');
      return [path, Number(facts.split(/ +/).at(-1))];
    }),
    (path) => git('show', '--end-of-options', `${commit}:${path}`),
  );
}

/** Where this branch left main, or nothing outside a clone that knows. */
export function findBase(root = REPOSITORY): string | undefined {
  try {
    return execFileSync('git', ['merge-base', 'HEAD', 'origin/main'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return undefined;
  }
}
