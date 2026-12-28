import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Whatever can change how any Level plays, or how the Bot is run. The lockfile isn't here, because the simulation's packages
 * are pinned to one version in its package.json and bring none of their own, which a test checks. So updating anything else
 * doesn't play every Level again.
 */
const AFFECTS_EVERY_LEVEL = [
  /^packages\/simulation\/(src\/|package\.json$)/,
  // The generator only writes Level files, and those count by themselves. What players make isn't among them.
  /^packages\/levels\/(src\/(?!generator\/|player\/)|scripts\/(?!(generate|kinds)\.ts$)|package\.json$)/,
  /^\.nvmrc$/,
];

const affectsEveryLevel = (file: string) => AFFECTS_EVERY_LEVEL.some((pattern) => pattern.test(file));

/** Names everything besides the Level itself that decides how the Bot gets on, as it is on the disk now. Any change to it gives another name. */
export function nameRules(root: string): string {
  const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: root, encoding: 'utf8', maxBuffer: 1e8 }).split('\0');
  const hash = createHash('sha256');
  for (const file of [...new Set(files)].filter(affectsEveryLevel).toSorted()) {
    // One that was deleted but not committed is still on the list.
    if (existsSync(join(root, file))) hash.update(`${file}\0`).update(readFileSync(join(root, file))).update('\0');
  }
  return hash.digest('hex');
}

/** The files that differ from a commit, as paths from the top of the repository. Includes work that isn't committed. */
export function findChangedFiles(root: string, since: string): string[] {
  const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
  return [
    // A file that has moved counts at both its old place and its new one.
    ...git('diff', '--name-only', '--no-renames', '-z', '--end-of-options', since, '--'),
    ...git('ls-files', '--others', '--exclude-standard', '-z'),
  ];
}

/** The list of Daily Challenges, from the top of the repository. */
export const DAILY_FILE = 'packages/levels/daily.json';

/** Picks the Levels that the Bot must play again after a change. All paths are from the top of the repository. */
export function selectLevels(levels: readonly string[], changed: readonly string[]): string[] {
  if (changed.some(affectsEveryLevel)) return [...levels];
  return levels.filter((level) => changed.includes(level));
}

/**
 * Picks the variations of Levels that the Bot must play again. Each has the name of its challenge and the path of the
 * Level that it varies. A challenge that is a Level itself is proven whenever that Level is.
 */
export function selectVariations<Variation extends { readonly file: string }>(variations: readonly Variation[], changed: readonly string[]): Variation[] {
  if (changed.includes(DAILY_FILE)) return [...variations];
  const affected = new Set(selectLevels(variations.map(({ file }) => file), changed));
  return variations.filter(({ file }) => affected.has(file));
}
