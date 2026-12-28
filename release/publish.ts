// Publishes the release that plan.ts worked out, once every check has passed: it tags the commit that was tested, adds the
// version and notes to main, and creates the release on GitHub. It runs beside a token that can write, so it uses only
// Node's own modules, and checks the plan, which comes from a job that ran code by others.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHANGELOG, MANIFEST, readVersion, writeRelease } from './files.ts';

type Environment = Readonly<Record<string, string | undefined>>;

const VERSION = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
/** The most characters that GitHub takes for a release. */
export const LONGEST_NOTES = 125_000;
/** How often to try again when somebody else changes main at the same moment. */
const ATTEMPTS = 3;
const BOT = { name: 'github-actions[bot]', email: '41898282+github-actions[bot]@users.noreply.github.com' };

function isAbove(version: string, other: string): boolean {
  const [a, b] = [version, other].map((each) => each.split('.').map(Number)) as [number[], number[]];
  const index = a.findIndex((part, at) => part !== b[at]);
  return index >= 0 && a[index]! > b[index]!;
}

/** Stops anything that isn't an ordinary next version with ordinary notes. */
export function checkPlan({ version, notes }: { readonly version: string; readonly notes: string }, current: string): void {
  if (!VERSION.test(version)) throw new Error(`${JSON.stringify(version.slice(0, 40))} is not a version`);
  if (!isAbove(version, current)) throw new Error(`${version} does not come after ${current}`);
  if (notes.trim() === '' || notes.length > LONGEST_NOTES || notes.includes('\0')) throw new Error('The notes are missing, too long or not text');
}

export async function publish(cwd: string, env: Environment): Promise<void> {
  const read = (name: string): string => {
    const value = env[name];
    if (!value) throw new Error(`${name} is not set`);
    return value;
  };
  const [version, notes, commit, token, repository] = ['RELEASE_VERSION', 'RELEASE_NOTES', 'GITHUB_SHA', 'GITHUB_TOKEN', 'GITHUB_REPOSITORY'].map(read) as [string, string, string, string, string];
  const server = env['GITHUB_SERVER_URL'] ?? 'https://github.com';
  const tag = `v${version}`;
  const git = (...args: string[]) =>
    execFileSync('git', args, {
      cwd,
      encoding: 'utf8',
      env: {
        ...process.env,
        GIT_AUTHOR_NAME: BOT.name,
        GIT_AUTHOR_EMAIL: BOT.email,
        GIT_COMMITTER_NAME: BOT.name,
        GIT_COMMITTER_EMAIL: BOT.email,
        // Here rather than in a command or a file, where it could be seen.
        GIT_CONFIG_COUNT: '1',
        GIT_CONFIG_KEY_0: `http.${server}/.extraheader`,
        GIT_CONFIG_VALUE_0: `AUTHORIZATION: basic ${Buffer.from(`x-access-token:${token}`).toString('base64')}`,
      },
    }).trim();

  if (!VERSION.test(version)) throw new Error(`${JSON.stringify(version.slice(0, 40))} is not a version`);
  // It is there already when only the last step failed, and the job runs again.
  if (!git('ls-remote', '--tags', 'origin', `refs/tags/${tag}`)) {
    // The commit that was tested, and not the one below, so that whatever was merged since then counts towards the next release.
    git('tag', '--force', tag, commit);
    for (let attempt = 1; ; attempt += 1) {
      git('fetch', '--quiet', '--depth=1', 'origin', 'main');
      git('checkout', '--quiet', '--force', '--detach', 'FETCH_HEAD');
      checkPlan({ version, notes }, readVersion(readFileSync(join(cwd, MANIFEST), 'utf8')));
      writeRelease(cwd, readFileSync(join(cwd, CHANGELOG), 'utf8'), { version, notes });
      git('add', MANIFEST, CHANGELOG);
      git('commit', '--quiet', '--no-verify', '--message', `chore(release): ${version} [skip ci]`);
      try {
        git('push', '--atomic', 'origin', 'HEAD:refs/heads/main', `refs/tags/${tag}`);
        break;
      } catch (error) {
        if (attempt === ATTEMPTS) throw error;
      }
    }
  }

  const response = await fetch(`${env['GITHUB_API_URL'] ?? 'https://api.github.com'}/repos/${repository}/releases`, {
    method: 'POST',
    headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ tag_name: tag, name: tag, body: notes }),
  });
  if (response.ok) return;
  const answer = await response.text();
  if (!answer.includes('already_exists')) throw new Error(`${tag} is on main, but GitHub answered ${response.status} when asked to create its release: ${answer.slice(0, 500)}`);
}

if (import.meta.main) {
  await publish(process.cwd(), process.env);
  console.log(`Published ${process.env['RELEASE_VERSION']}`);
}
