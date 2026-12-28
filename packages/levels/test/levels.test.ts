import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, test } from 'vitest';
import { formatLevel } from '../src/index.ts';
import { findLevelFiles, readLevel } from '../src/files.ts';

const PACKAGE = fileURLToPath(new URL('../', import.meta.url));
const FIRST_STEPS = join(PACKAGE, 'examples/first-steps.json');
const files = findLevelFiles();

test('there are Level files to check', () => {
  expect(files).toContain(FIRST_STEPS);
});

// Runs in CI, so no Level can be merged unless it passes. `pnpm bot:check` proves that it can also be beaten.
test.each(files.map((file) => relative(PACKAGE, file)))('%s is valid, can be played and has enough mass', (file) => {
  expect(() => readLevel(join(PACKAGE, file))).not.toThrow();
});

// So that a Level saved by the editor differs from the one it opened only where it was changed.
test.each(files.map((file) => relative(PACKAGE, file)))('%s is written as the editor writes it', (file) => {
  const contents = readFileSync(join(PACKAGE, file), 'utf8');

  // Some were written by a script that gives whole numbers a decimal, such as 1.0.
  expect(formatLevel(JSON.parse(contents))).toBe(contents.replaceAll(/(\d)\.0\b/g, '$1'));
});

const folder = mkdtempSync(join(tmpdir(), 'noshwick-levels-'));
afterAll(() => rmSync(folder, { recursive: true }));

/** Saves a changed copy of the example Level. */
function saveChanged(name: string, change: Record<string, unknown>): string {
  const path = join(folder, name);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify({ ...JSON.parse(readFileSync(FIRST_STEPS, 'utf8')), ...change }));
  return path;
}

describe('reading a Level file', () => {
  test('a file that is not JSON is rejected', () => {
    const path = join(folder, 'broken.json');
    writeFileSync(path, '{ "version": 1, ');

    expect(() => readLevel(path)).toThrow(/^the file: is not valid JSON/);
  });

  test('a Level without enough mass is rejected', () => {
    expect(() => readLevel(saveChanged('hungry.json', { tierMass: [2.5, 500] }))).toThrow(/^tierMass\[1\]: Tier 3 can't be reached/);
  });

  test('a kind with another shape than its model is rejected', () => {
    const crate = { shape: 'box', size: [1, 1, 1], material: 'wood' };
    const { objects } = JSON.parse(readFileSync(FIRST_STEPS, 'utf8'));

    expect(() => readLevel(saveChanged('odd.json', { objects: { ...objects, 'apple crate': crate } }))).toThrow(/^objects\["apple crate"\]: differs from its model/);
  });

  test('a Level whose key is behind its own gate is rejected', () => {
    const { layout, objects } = JSON.parse(readFileSync(FIRST_STEPS, 'utf8'));
    const gate = { type: 'gate', x: 0, z: -11.8, length: 30, key: 'yard key' };
    const withKey = (z: number) => ({
      objects: { ...objects, 'yard key': { shape: 'box', size: [1, 1.1, 1.1], material: 'metal' } },
      layout: { ...layout, placements: [...layout.placements, { kind: 'yard key', x: 12, z }] },
      obstacles: [gate],
    });

    expect(() => readLevel(saveChanged('locked.json', withKey(-13.5)))).toThrow(/obstacles\[0\]\.key: no "yard key" can be swallowed while this gate is shut/);
    expect(() => readLevel(saveChanged('open.json', withKey(12)))).not.toThrow();
  });

  test('scenery without a model is rejected', () => {
    const { layout } = JSON.parse(readFileSync(FIRST_STEPS, 'utf8'));

    expect(() => readLevel(saveChanged('bare.json', { layout: { ...layout, scenery: [{ kind: 'castle', x: 0, z: -20 }] } }))).toThrow(
      /^layout\.scenery\[0\]\.kind: "castle" has no model/,
    );
  });

  test('a Level in the folder of another World is rejected', () => {
    expect(() => readLevel(saveChanged('worlds/city/1.json', {}))).toThrow(/^world: is "farmyard", but .* "city"/);
    expect(() => readLevel(saveChanged('worlds/farmyard/1.json', {}))).not.toThrow();
  });
});

const bot = (...options: string[]) =>
  spawnSync(process.execPath, [join(PACKAGE, 'scripts/bot.ts'), ...options], { encoding: 'utf8' });

describe('the bot command', () => {
  test('reports five runs of a Level that passes', () => {
    const { status, stdout } = bot(FIRST_STEPS);

    expect(stdout.match(/seed \d+: cleared, [\d.]+ s left \(\d+%\), [123] Stars?/g)).toHaveLength(5);
    expect(stdout).toContain('Passed: 5 of 5');
    expect(status).toBe(0);
  });

  test('fails an impossible Level, and says how to repeat each failed run', () => {
    const { status, stdout } = bot(saveChanged('impossible.json', { timeLimit: 3 }));

    expect(stdout).toContain('Failed: 0 of 5');
    expect(stdout.match(/Repeat it with: pnpm bot .*impossible\.json --seed \d+/g)).toHaveLength(5);
    expect(status).toBe(1);
  });

  test('repeats one run', () => {
    const all = bot(FIRST_STEPS).stdout;
    const { stdout } = bot(FIRST_STEPS, '--seed', '3');

    const [run] = stdout.match(/seed 3: .*/)!;
    expect(all).toContain(run);
    expect(stdout.match(/seed \d+:/g)).toHaveLength(1);
  });

  test('lists the problems of an invalid Level', () => {
    const { status, stderr } = bot(saveChanged('invalid.json', { timeLimit: 0 }));

    expect(stderr).toMatch(/This Level has problems:\n {2}timeLimit: /);
    expect(status).toBe(1);
  });
}, 30_000);
