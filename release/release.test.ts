import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { CHANGELOG, MANIFEST, readVersion, withNotes, withVersion } from './files.ts';
import { planRelease, toOutputs } from './plan.ts';
import { checkPlan, LONGEST_NOTES, publish } from './publish.ts';

/** As on a computer that has never used Git. */
const CLEAN = {
  PATH: process.env['PATH'] ?? '', HOME: tmpdir(), GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@example.invalid', GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@example.invalid',
};
const GITHUB = 'https://github.com/owner/repo';
const NOTES = '## 0.2.0 (2026-12-26)\n\n### Features\n\n* a footer\n';

let folder: string;
let clone: string;
let remote: string;
const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8', env: CLEAN }).trim();

/** Commits a file and returns the commit. */
function commit(message: string, path: string, contents: string): string {
  mkdirSync(dirname(join(clone, path)), { recursive: true });
  writeFileSync(join(clone, path), contents);
  git(clone, 'add', '.');
  git(clone, 'commit', '--quiet', '--message', message);
  return git(clone, 'rev-parse', 'HEAD');
}

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'noshwick-release-'));
  [clone, remote] = [join(folder, 'clone'), join(folder, 'remote.git')];
  git(folder, 'init', '--quiet', '--bare', '--initial-branch=main', remote);
  git(folder, 'init', '--quiet', '--initial-branch=main', clone);
  git(clone, 'remote', 'add', 'origin', remote);
  commit('feat: long before there were releases', MANIFEST, '{\n  "name": "game",\n  "version": "0.1.0"\n}\n');
});
afterEach(() => rmSync(folder, { recursive: true }));

/** Plans with the address of GitHub, which needs a token that these tests don't have either. */
function plan() {
  git(clone, 'remote', 'set-url', 'origin', GITHUB);
  return planRelease(clone, CLEAN);
}

describe('the plan', () => {
  test('counts the first release from the commit that added the changelog', async () => {
    const before = git(clone, 'rev-parse', 'HEAD');
    commit('ci: release every merge', CHANGELOG, '# Changelog\n');
    const head = commit('feat: add a footer', 'footer.txt', 'A footer');

    const planned = await plan();

    expect(planned?.version).toBe('0.2.0');
    expect(planned?.notes).toContain('add a footer');
    expect(planned?.notes).not.toContain('long before');
    expect(planned?.notes).toContain(`${GITHUB}/compare/${before}...v0.2.0`);
    // Nothing is left behind.
    expect(git(clone, 'tag', '--list')).toBe('');
    expect(git(clone, 'rev-parse', 'HEAD')).toBe(head);
    expect(git(clone, 'config', '--local', '--list').toLowerCase()).not.toContain('insteadof');
  });

  test('counts from the commit that brought everything when the repository began with it', async () => {
    git(clone, 'checkout', '--quiet', '--orphan', 'other');
    git(clone, 'rm', '--quiet', '--force', '-r', '.');
    commit('Initial commit', 'README.md', 'A game');
    writeFileSync(join(clone, CHANGELOG), '# Changelog\n');
    const start = commit('feat: bring the game here', MANIFEST, '{\n  "name": "game",\n  "version": "0.1.0"\n}\n');
    git(clone, 'branch', '--force', 'main');
    git(clone, 'checkout', '--quiet', 'main');
    expect(await plan()).toBeNull();

    commit('feat: add a footer', 'footer.txt', 'A footer');
    const planned = await plan();

    expect(planned?.version).toBe('0.2.0');
    expect(planned?.notes).not.toContain('bring the game here');
    expect(planned?.notes).toContain(`${GITHUB}/compare/${start}...v0.2.0`);
  });

  test('counts later releases from the last tag, and is empty when players would notice nothing', async () => {
    commit('ci: release every merge', CHANGELOG, '# Changelog\n');
    git(clone, 'tag', 'v0.2.0');
    commit('docs: explain it', 'docs.txt', 'How');
    expect(await plan()).toBeNull();

    commit('fix: keep the footer in place', 'footer.txt', 'A better footer');
    expect(await plan()).toMatchObject({ version: '0.2.1' });
  });

  test('is passed on whole, whatever is in the notes', () => {
    expect(toOutputs({ version: '1.2.3', notes: 'a\nversion=9.9.9\nb' })).toMatch(/^version=1\.2\.3\nnotes<<(end-[\w-]+)\na\nversion=9\.9\.9\nb\n\1\n$/);
  });
});

describe('the files', () => {
  test('get the new version, and the notes above the earlier ones', () => {
    expect(withVersion('{ "version": "0.1.0", "other": { "version": "0.1.0" } }', '0.2.0')).toBe('{ "version": "0.2.0", "other": { "version": "0.1.0" } }');
    expect(withNotes('# Changelog\n\n## 0.1.0\n\n* a\n', '## 0.2.0\n\n* b\n\n')).toBe('# Changelog\n\n## 0.2.0\n\n* b\n\n## 0.1.0\n\n* a\n');
  });
});

describe('publishing', () => {
  let asked: { readonly url: string | undefined; readonly authorization: string | undefined; readonly body: unknown }[];
  let api: string;
  let close: () => void;
  let answer: { status: number; body: string };

  beforeEach(async () => {
    asked = [];
    answer = { status: 201, body: '{}' };
    const server = createServer((request, response) => {
      let body = '';
      request.on('data', (part) => (body += part));
      request.on('end', () => {
        asked.push({ url: request.url, authorization: request.headers.authorization, body: JSON.parse(body) });
        response.writeHead(answer.status).end(answer.body);
      });
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    api = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    close = () => server.close();
  });
  afterEach(() => close());

  const release = (sha: string, changes = {}) =>
    publish(clone, { RELEASE_VERSION: '0.2.0', RELEASE_NOTES: NOTES, GITHUB_SHA: sha, GITHUB_TOKEN: 'not-a-real-token', GITHUB_REPOSITORY: 'owner/repo', GITHUB_API_URL: api, ...changes });

  test('tags what was tested, and adds the version and notes to whatever main is by then', async () => {
    const tested = commit('feat: add a footer', CHANGELOG, '# Changelog\n\n## 0.1.0\n');
    const later = commit('fix: something merged meanwhile', 'later.txt', 'Later');
    git(clone, 'push', '--quiet', 'origin', 'main');
    git(clone, 'checkout', '--quiet', '--detach', tested);

    await release(tested);

    expect(git(remote, 'rev-parse', 'v0.2.0')).toBe(tested);
    expect(git(remote, 'rev-parse', 'main^')).toBe(later);
    expect(git(remote, 'log', '-1', '--format=%s, %an', 'main')).toBe('chore(release): 0.2.0 [skip ci], github-actions[bot]');
    expect(readVersion(git(remote, 'show', `main:${MANIFEST}`))).toBe('0.2.0');
    expect(git(remote, 'show', `main:${CHANGELOG}`)).toBe(`# Changelog\n\n${NOTES}\n## 0.1.0`);
    expect(asked).toEqual([{ url: '/repos/owner/repo/releases', authorization: 'Bearer not-a-real-token', body: { tag_name: 'v0.2.0', name: 'v0.2.0', body: NOTES } }]);

    // Running it again after a failure at the end changes nothing on main.
    const main = git(remote, 'rev-parse', 'main');
    answer = { status: 422, body: '{"errors":[{"code":"already_exists"}]}' };
    await release(tested);
    expect(git(remote, 'rev-parse', 'main')).toBe(main);
    answer = { status: 500, body: 'Oh no' };
    await expect(release(tested)).rejects.toThrow('GitHub answered 500');
  });

  test('refuses a plan that makes no sense, and then changes nothing', async () => {
    const tested = commit('feat: add a footer', CHANGELOG, '# Changelog\n');
    git(clone, 'push', '--quiet', 'origin', 'main');

    await expect(release(tested, { RELEASE_VERSION: '0.0.9' })).rejects.toThrow('0.0.9 does not come after 0.1.0');
    await expect(release(tested, { RELEASE_VERSION: '1.0.0; echo' })).rejects.toThrow('is not a version');
    expect(git(remote, 'rev-parse', 'main')).toBe(tested);
    expect(git(remote, 'tag', '--list')).toBe('');
    expect(asked).toEqual([]);
  });

  test.each(['', 'a\0b', 'x'.repeat(LONGEST_NOTES + 1)])('refuses notes that GitHub would not take', (notes) => {
    expect(() => checkPlan({ version: '0.2.0', notes }, '0.1.0')).toThrow('The notes are missing, too long or not text');
  });

  test('runs no code by others beside the token', () => {
    for (const file of ['publish.ts', 'files.ts']) {
      const imported = [...readFileSync(new URL(file, import.meta.url), 'utf8').matchAll(/\bfrom '([^']+)'/g)].map(([, name]) => name!);
      expect(imported).not.toEqual([]);
      expect(imported.filter((name) => !name.startsWith('node:') && name !== './files.ts')).toEqual([]);
    }
  });
});
