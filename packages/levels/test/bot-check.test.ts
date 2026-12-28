import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { botSeeds, loadPhysics, runBot, type BotRun, type LevelSpec } from '@noshwick/simulation';
import { describe, expect, onTestFinished, test } from 'vitest';
import { findChangedFiles, nameRules, selectLevels } from '../src/changes.ts';
import { findLevelFiles, readLevel } from '../src/files.ts';
import { sortByMap, WORLDS } from '../src/map.ts';
import { playRuns } from '../src/play.ts';
import { median, passes, writeReport, type LevelResult } from '../src/report.ts';
import { countJobs, findRuns, MOST_JOBS, nameRuns, shareOut, writeRuns } from '../src/shares.ts';

const CITY = 'packages/levels/worlds/city/1.json';
const FARMYARD = 'packages/levels/worlds/farmyard/2.json';
const EXAMPLE = 'packages/levels/examples/first-steps.json';

describe('choosing the Levels to play', () => {
  const levels = [CITY, FARMYARD, EXAMPLE];

  test('a changed Level is played alone', () => {
    expect(selectLevels(levels, [FARMYARD, 'README.md', 'apps/web/src/App.tsx'])).toEqual([FARMYARD]);
  });

  test.each([
    'packages/simulation/src/simulation.ts',
    'packages/simulation/src/mechanics/flee.ts',
    'packages/simulation/package.json',
    'packages/levels/src/report.ts',
    'packages/levels/scripts/check-levels.ts',
    '.nvmrc',
  ])('a change to %s plays every Level', (file) => {
    expect(selectLevels(levels, [file])).toEqual(levels);
  });

  test('nothing is played when no Level is affected', () => {
    expect(selectLevels(levels, ['pnpm-lock.yaml', 'packages/levels/bot-runs.json', 'packages/simulation/test/bot.test.ts', 'packages/levels/README.md', 'packages/levels/src/generator/plan.ts', 'packages/levels/scripts/generate.ts', 'packages/levels/src/player/check.ts', 'packages/levels/scripts/kinds.ts', 'packages/levels/starters/city.json', 'packages/levels/worlds/city/gone.json'])).toEqual([]);
  });

  test('changes are found since a commit, committed or not', () => {
    const root = mkdtempSync(join(tmpdir(), 'noshwick-changes-'));
    onTestFinished(() => rmSync(root, { recursive: true }));
    const git = (...args: string[]) =>
      execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', ...args], { cwd: root, stdio: 'pipe' });
    const save = (path: string, contents: string) => {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), contents);
    };
    git('init');
    for (const path of ['kept', 'deleted', 'edited', 'worlds/moved']) save(path, `${path}\n`);
    git('add', '.');
    git('commit', '-m', 'Before');
    git('rm', 'deleted');
    git('mv', 'worlds/moved', 'worlds/été');
    git('commit', '-m', 'After');
    save('edited', 'new\n');
    save('worlds/new', 'new\n');

    expect(findChangedFiles(root, 'HEAD^1').toSorted()).toEqual(['deleted', 'edited', 'worlds/moved', 'worlds/new', 'worlds/été']);
    expect(() => findChangedFiles(root, 'no-such-commit')).toThrow();
  });
});

test('the simulation has only packages of one exact version, which bring no others, so its package.json says all that it runs on', () => {
  const root = new URL('../../../', import.meta.url);
  const { dependencies } = JSON.parse(readFileSync(new URL('packages/simulation/package.json', root), 'utf8')) as { dependencies: Record<string, string> };
  const snapshots = readFileSync(new URL('pnpm-lock.yaml', root), 'utf8').split('\nsnapshots:\n').at(-1)!;
  expect(Object.keys(dependencies)).not.toEqual([]);
  for (const [name, version] of Object.entries(dependencies)) {
    expect(version).toMatch(/^\d+\.\d+\.\d+$/);
    // A package that needs no others has nothing under its name.
    expect(snapshots).toMatch(new RegExp(`^ {2}'?${name}@${version.replaceAll('.', '\\.')}'?: \\{\\}$`, 'm'));
  }
});

describe('the order of the Map', () => {
  test('is by World and number, with the examples last', () => {
    const levels = ['examples/a', 'worlds/school/1', 'worlds/farmyard/10', 'worlds/farmyard/2', 'worlds/city/1'];

    expect(sortByMap(levels.map((level) => `packages/levels/${level}.json`)).map((path) => path.split('/').slice(-2).join('/'))).toEqual([
      'city/1.json',
      'farmyard/2.json',
      'farmyard/10.json',
      'school/1.json',
      'examples/a.json',
    ]);
  });

  test('knows all fifty Worlds, and every one that has Levels', () => {
    expect(new Set(WORLDS).size).toBe(50);
    const used = findLevelFiles().filter((file) => basename(dirname(dirname(file))) === 'worlds');
    for (const file of used) expect(WORLDS).toContain(basename(dirname(file)).replaceAll('-', ' '));
  });
});

test('runs shared between processors match runs played one after another', async () => {
  const { level } = readLevel(findLevelFiles().find((file) => file.endsWith('first-steps.json'))!);
  // The last one is impossible, so its runs end at another time from the rest.
  const jobs = [level, { ...level, timeLimit: 3 } satisfies LevelSpec].flatMap((each) => [1, 2, 3].map((seed) => ({ level: each, seed })));
  const physics = await loadPhysics();
  const expected = jobs.map(({ level: each, seed }) => runBot(physics, each, seed));

  expect(await playRuns(jobs, 1)).toEqual(expected);
  expect(await playRuns(jobs, 4)).toEqual(expected);
  expect(await playRuns([], 4)).toEqual([]);
}, 60_000);

/** Runs of a Level of 100 seconds, from the seconds left in each. None left is a run that failed. */
function result(path: string, timesLeft: readonly number[]): LevelResult {
  const runs = timesLeft.map((timeLeft, index): BotRun => {
    const cleared = timeLeft > 0;
    const stars = !cleared ? 0 : timeLeft >= 40 ? 3 : timeLeft >= 20 ? 2 : 1;
    return { seed: index + 1, result: cleared ? 'cleared' : 'failed', timeLeft, stars, tier: cleared ? 3 : 2, counts: timeLeft >= 10 };
  });
  return { path, level: { timeLimit: 100, tierMass: [1, 2] }, problems: [], runs };
}

/** The cells of a Level's row under Difficulty. */
function difficulty(results: readonly LevelResult[]): string[][] {
  const [, section = ''] = writeReport(results, results.length).split('## Difficulty');
  return section
    .split('## Every run')[0]!
    .split('\n')
    .filter((line) => line.startsWith('| '))
    .slice(2)
    .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()));
}

describe('the report', () => {
  test('the median is the middle value, or halfway between the middle two', () => {
    expect(median([5, 1, 3])).toBe(3);
    expect(median([4, 1, 3, 2])).toBe(2.5);
  });

  test('shows the medians, clears and final Tier of each Level, in the order given', () => {
    expect(difficulty([result(CITY, [50, 60, 30, 45, 0]), result(FARMYARD, [35, 25, 0, 0, 0])])).toEqual([
      ['city/1', '45%', '3', '4 of 5', '3 of 3', ''],
      ['farmyard/2', '0%', '0', '2 of 5', '2 of 3', '🔴 **Nearly impossible**'],
    ]);
  });

  test.each([
    [[75, 75, 75, 75, 75], '🔵 **Too easy**'],
    [[74, 74, 74, 74, 74], ''],
    [[20, 20, 20, 20, 20], ''],
    [[19, 19, 19, 19, 19], '🔴 **Nearly impossible**'],
    // The median is good, but too many runs fail for the Level to pass.
    [[80, 80, 80, 0, 0], '🔴 **Nearly impossible**'],
  ])('with %j%% of the time left, the note is "%s"', (timesLeft, note) => {
    expect(difficulty([result(CITY, timesLeft)])[0]!.at(-1)).toBe(note);
  });

  test('says that it does not measure fun', () => {
    expect(writeReport([result(CITY, [50, 50, 50, 50, 50])], 1)).toContain('This does not measure fun.');
  });

  test('lists every Level, seed and result', () => {
    const report = writeReport([result(CITY, [50, 9.96, 0, 50, 50]), result(FARMYARD, [50, 50, 50, 50, 50])], 14);

    expect(report).toContain('| city/1 | 1 | ✅ Cleared | 50.0 s (50%) | 3 |');
    // Never rounded up to the 10% that it missed.
    expect(report).toContain('| city/1 | 2 | ❌ Cleared with too little time left | 10.0 s (9%) | 1 |');
    expect(report).toContain('| city/1 | 3 | ❌ Ran out of time | 0.0 s (0%) | 0 |');
    expect(report.match(/^\| farmyard\/2 \| [1-5] \|/gm)).toHaveLength(5);
    expect(report).toContain('2 of 14');
  });

  test('a Level needs four runs that count to pass, and a failed one says how to repeat it', () => {
    const passed = result(CITY, [50, 50, 50, 50, 0]);
    const failed = result(FARMYARD, [50, 50, 50, 9, 0]);

    expect(passes(passed)).toBe(true);
    expect(passes(failed)).toBe(false);
    const report = writeReport([passed, failed], 2);
    expect(report).toContain('1 of 2 Levels failed');
    expect(report.match(/pnpm bot .*/g)).toEqual([4, 5].map((seed) => `pnpm bot ${FARMYARD} --seed ${seed}\``));
  });

  test('a Level that could not be played fails, with its problems', () => {
    const broken: LevelResult = { path: CITY, problems: [{ path: ['timeLimit'], message: 'must be more than 0' }], runs: [] };

    expect(passes(broken)).toBe(false);
    expect(writeReport([broken], 1)).toContain('timeLimit: must be more than 0');
    expect(difficulty([broken])[0]!.at(-1)).toBe('Could not be played');
  });

  test('says when there was nothing to play', () => {
    expect(writeReport([], 14)).toContain('the Bot had nothing to play');
  });
});

/** A Level of a World in which every run has the same time left. */
const level = (world: string, number: number, timeLeft: number) => result(`packages/levels/worlds/${world}/${number}.json`, Array.from({ length: 5 }, () => timeLeft));
const sectionOf = (results: readonly LevelResult[], heading: string) => writeReport(results, results.length).split(`## ${heading}`)[1]!.split('\n## ')[0]!;

describe('sudden jumps', () => {
  test('are found within a World, both ways, but not in the step out of a Finale', () => {
    const jumps = sectionOf([level('city', 1, 70), level('city', 2, 50), level('city', 3, 29), level('city', 4, 60), level('city', 10, 41), level('city', 11, 70)], 'Sudden jumps');

    expect(jumps).toContain('| city/3 | city/2 | 50% | 29% | 📈 Harder |');
    expect(jumps).toContain('| city/4 | city/3 | 29% | 60% | 📉 Easier |');
    expect(jumps.match(/^\| city/gm)).toHaveLength(2);
  });

  test('never compare one World with another, whatever order they come in', () => {
    expect(sectionOf([level('school', 2, 20), level('city', 1, 70), level('school', 1, 30), level('city', 2, 60)], 'Sudden jumps')).toContain('There are none.');
  });

  test('show in the order of play, with the Worlds that are out of line', () => {
    const courses = sectionOf([level('city', 1, 70), level('school', 1, 68), level('garden', 1, 40), level('city', 10, 30)], 'By Course');

    expect(courses).toContain('| 1 | 3 | 68% | 0 | garden 40% |');
    expect(courses).toContain('| 10 (Finales) | 1 | 30% | -38 |  |');
  });
});

describe('sharing and reusing what the Bot has played', () => {
  test('every Level is in exactly one share, and the shares have about as much work', () => {
    const levels = Array.from({ length: 100 }, (_, index) => index + 1);
    const shares = shareOut(levels, 7, (work) => work);

    expect(shares.flat().toSorted((a, b) => a - b)).toEqual(levels);
    const totals = shares.map((share) => share.reduce((sum, work) => sum + work, 0));
    expect(Math.max(...totals) - Math.min(...totals)).toBeLessThan(20);
    expect(shareOut([], 1, () => 1)).toEqual([[]]);
  });

  test('there is always a job, and never more than run at once', () => {
    expect([0, 1, 1e12].map(countJobs)).toEqual([1, 1, MOST_JOBS]);
  });

  const { file } = readLevel(findLevelFiles().find((each) => each.endsWith('first-steps.json'))!);
  const { runs } = result(CITY, [50, 50, 50, 50, 50]);
  const own = botSeeds(file.seed).map((seed, index) => ({ ...runs[index]!, seed }));

  test('runs are known by the rules and by everything in the Level', () => {
    const name = nameRuns('rules', file);

    expect(findRuns({ [name]: own }, name, file)).toEqual(own);
    for (const other of [nameRuns('other rules', file), nameRuns('rules', { ...file, timeLimit: file.timeLimit + 1 }), nameRuns('rules', { ...file, mechanics: [], targets: [] })]) expect(findRuns({ [name]: own }, other, file)).toBeUndefined();
    // Neither too few runs nor runs with other seeds prove anything.
    expect(findRuns({ [name]: own.slice(1) }, name, file)).toBeUndefined();
    expect(findRuns({ [name]: runs.map((run) => ({ ...run, seed: run.seed + 7 })) }, name, file)).toBeUndefined();
  });

  test('recorded runs are written in one order, a line for each Level', () => {
    const text = writeRuns({ b: own, a: own });

    expect(JSON.parse(text)).toEqual({ a: own, b: own });
    expect(text).toBe(writeRuns({ a: own, b: own }));
    expect(text.trimEnd().split('\n')).toHaveLength(4);
    expect(JSON.parse(writeRuns({}))).toEqual({});
  });

  test('the rules change with the simulation, a Mechanic and the check, and with nothing else', () => {
    const root = mkdtempSync(join(tmpdir(), 'noshwick-rules-'));
    onTestFinished(() => rmSync(root, { recursive: true }));
    execFileSync('git', ['init'], { cwd: root, stdio: 'pipe' });
    const save = (path: string, contents: string) => {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), contents);
      return nameRules(root);
    };
    let before = save('packages/simulation/src/simulation.ts', 'one');
    expect(save('packages/levels/src/generator/generate.ts', 'one')).toBe(before);
    expect(save('packages/levels/worlds/city/1.json', '{}')).toBe(before);
    expect(save('pnpm-lock.yaml', 'one')).toBe(before);
    for (const path of ['packages/simulation/src/simulation.ts', 'packages/simulation/src/mechanics/flee.ts', 'packages/levels/src/check.ts', 'packages/levels/scripts/check-levels.ts', '.nvmrc']) {
      const after = save(path, 'two');
      expect(after).not.toBe(before);
      before = after;
    }
  });
});
