// Has semantic-release work out the next version and its notes from the commits since the last release, and writes both into
// this clone, so that the site that CI builds and tests already has them. It runs code by others, so it never gets a token
// that can write: publish.ts does the rest once every check has passed.
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import semanticRelease from 'semantic-release';
import { CHANGELOG, MANIFEST, readVersion, writeRelease } from './files.ts';

export interface Plan {
  readonly version: string;
  /** Markdown. */
  readonly notes: string;
}

type Environment = Readonly<Record<string, string | undefined>>;

const PRESET = { preset: 'conventionalcommits' };

/**
 * Before the first release there is no tag to count from. Releases began with the changelog, so everything before the
 * commit that added it counts as the version that it was then. In a repository that began with both, that commit is the start.
 */
function findStart(git: (...args: string[]) => string): { readonly tag: string; readonly commit: string } | null {
  if (git('tag', '--list', 'v*')) return null;
  const added = git('log', '--diff-filter=A', '--format=%H', '--', CHANGELOG).split('\n').at(-1);
  if (!added) throw new Error(`${CHANGELOG} has not been committed`);
  const isThere = git('ls-tree', '--name-only', `${added}^`, '--', MANIFEST) !== '';
  const commit = isThere ? git('rev-parse', `${added}^`) : added;
  return { tag: `v${readVersion(git('show', `${commit}:${MANIFEST}`))}`, commit };
}

/** The release that the commits of a clone ask for, or null if they change nothing that players would notice. */
export async function planRelease(cwd: string, env: Environment): Promise<Plan | null> {
  const git = (...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  const start = findStart(git);
  // Whatever semantic-release fetches from GitHub, or checks that it could push there, stays in this clone. It then needs no
  // token, and the links in the notes still lead to GitHub.
  const redirect = `url.${cwd}`;
  git('config', '--local', `${redirect}.insteadOf`, git('remote', 'get-url', 'origin'));
  if (start) git('tag', start.tag, start.commit);
  try {
    const result = await semanticRelease(
      {
        branches: ['main'],
        tagFormat: 'v${version}',
        dryRun: true,
        plugins: [
          ['@semantic-release/commit-analyzer', PRESET],
          ['@semantic-release/release-notes-generator', PRESET],
        ],
      },
      { cwd, env: env as Record<string, string> },
    );
    if (!result) return null;
    const { version, notes = '' } = result.nextRelease;
    // GitHub doesn't have the first tag, so the link compares with its commit.
    return { version, notes: start ? notes.replaceAll(`/compare/${start.tag}...`, `/compare/${start.commit}...`) : notes };
  } finally {
    if (start) git('tag', '--delete', start.tag);
    git('config', '--local', '--remove-section', redirect);
  }
}

/** What later jobs read. The notes have several lines, so they end at a line that nothing in them can guess. */
export function toOutputs({ version, notes }: Plan): string {
  const end = `end-${randomUUID()}`;
  return `version=${version}\nnotes<<${end}\n${notes}\n${end}\n`;
}

if (import.meta.main) {
  const cwd = process.cwd();
  const git = (...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8' });
  // The last release may have been published since this commit was pushed, so its files come from main as it is now.
  git('fetch', '--quiet', '--tags', 'origin', 'main');
  const [changelog, manifest] = [git('show', `FETCH_HEAD:${CHANGELOG}`), git('show', `FETCH_HEAD:${MANIFEST}`)];
  const plan = await planRelease(cwd, process.env);
  writeRelease(cwd, changelog, plan ?? { version: readVersion(manifest), notes: '' });
  console.log(plan ? `The next release is ${plan.version}` : 'There is nothing to release');
  const outputs = process.env['GITHUB_OUTPUT'];
  if (plan && outputs) appendFileSync(outputs, toOutputs(plan));
}
