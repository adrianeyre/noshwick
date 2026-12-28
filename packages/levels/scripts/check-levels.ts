import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { botSeeds, LevelError, type BotRun, type LevelFile, type LevelSpec } from '@noshwick/simulation';
import { DAILY_FILE, findChangedFiles, nameRules, selectLevels, selectVariations } from '../src/changes.ts';
import { CHALLENGES, nameChallenge } from '../src/daily.ts';
import { findChallengeFile, findLevelFiles, readChallenge, readLevel } from '../src/files.ts';
import { sortByMap } from '../src/map.ts';
import { playRuns } from '../src/play.ts';
import { passes, writeReport, type LevelResult } from '../src/report.ts';
import { countJobs, findRuns, nameRuns, shareOut, workOf, writeRuns, type Known } from '../src/shares.ts';

// Has the Bot play every Level and every variation that is a Daily Challenge, and prints the report.
//
//   --since <commit>   plays only those that have changed since then
// Runs that are recorded in packages/levels/bot-runs.json aren't played again unless something has changed since.
//
//   --record           adds the new runs to that file, to commit with whatever changed
//   --audit <8>        only plays that many of the recorded Levels again, picked at random, and fails if any run differs
//   --known <file>     reuses the runs in this file too, and writes there everything that is known by the end
//
// CI shares the work between jobs. Each step below works out for itself what there is to play, from the same commit and
// the same file of known runs, so no Level can fall between two jobs.
//
//   --plan             only says how many jobs should share the work, and tells GitHub
//   --share <2/5>      plays the second of five shares, and writes its runs to the file given with --write
//   --played <file>    reports on runs that were shared, and plays nothing. Give it once for each file
const { values } = parseArgs({
  options: {
    since: { type: 'string' },
    known: { type: 'string' },
    record: { type: 'boolean', default: false },
    audit: { type: 'string' },
    plan: { type: 'boolean', default: false },
    share: { type: 'string' },
    write: { type: 'string' },
    played: { type: 'string', multiple: true },
  },
});
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
// pnpm runs this in its package, but a path is meant from where the person is.
const pathOf = (path: string) => resolve(process.env['INIT_CWD'] ?? '.', path);
const readRuns = (path: string) => (existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as Known) : {});

const levelFiles = sortByMap(findLevelFiles().map((file) => relative(ROOT, file)));
const variations = CHALLENGES.flatMap((challenge) =>
  challenge.changes ? [{ path: nameChallenge(challenge), file: relative(ROOT, findChallengeFile(challenge)), read: () => readChallenge(challenge) }] : [],
);
const changed = values.since === undefined ? null : findChangedFiles(ROOT, values.since);
const affected = new Set([
  ...(changed ? selectLevels(levelFiles, changed) : levelFiles),
  ...(changed ? selectVariations(variations, changed) : variations).map(({ path }) => path),
]);

const RECORD = resolve(ROOT, 'packages/levels/bot-runs.json');
const recorded = readRuns(RECORD);
const known = { ...(values.known === undefined ? {} : readRuns(pathOf(values.known))), ...recorded };
const rules = nameRules(ROOT);
/** A Level that the Bot can play, with its runs if they are known. */
interface Playable {
  readonly path: string;
  readonly file: LevelFile;
  readonly level: LevelSpec;
  readonly name: string;
  readonly runs: readonly BotRun[] | undefined;
}

const all = [...levelFiles.map((path) => ({ path, read: () => readLevel(resolve(ROOT, path)) })), ...variations].map(({ path, read }): Playable | Pick<LevelResult, 'path' | 'problems'> => {
  try {
    const { file, level } = read();
    const name = nameRuns(rules, file);
    return { path, level, file, name, runs: findRuns(known, name, file) };
  } catch (error) {
    if (!(error instanceof LevelError)) throw error;
    return { path, problems: error.problems };
  }
});
const toPlay = all.flatMap((each) => ('file' in each && !each.runs && affected.has(each.path) ? [each] : []));

async function play(levels: readonly Playable[]): Promise<Known> {
  const start = performance.now();
  const jobs = levels.flatMap(({ name, level, file }) => botSeeds(file.seed).map((seed) => ({ name, level, seed })));
  const runs = await playRuns(jobs);
  const played: { [name: string]: BotRun[] } = {};
  for (const [index, { name }] of jobs.entries()) (played[name] ??= []).push(runs[index]!);
  console.log(`The Bot played ${levels.length} Levels in ${((performance.now() - start) / 1000).toFixed(0)} s`);
  return played;
}

function report(played: Known): void {
  const results = all.flatMap((each): LevelResult[] => {
    if (!('file' in each)) return affected.has(each.path) ? [{ ...each, runs: [] }] : [];
    const runs = each.runs ?? findRuns(played, each.name, each.file);
    // Whatever nobody has played can't pass, unless this change has nothing to do with it.
    return runs || affected.has(each.path) ? [{ path: each.path, level: each.level, problems: runs ? [] : [{ path: [], message: 'was not played' }], runs: runs ?? [] }] : [];
  });
  const text = writeReport(results, all.length, toPlay.length);
  console.log(text);
  // GitHub shows this file on the run's summary page, and lines that start with ::error beside the files of a pull request.
  const summary = process.env['GITHUB_STEP_SUMMARY'];
  if (summary) appendFileSync(summary, text);
  const failed = results.filter((result) => !passes(result));
  if (process.env['GITHUB_ACTIONS']) for (const { path } of failed) console.log(`::error file=${path.startsWith('daily/') ? DAILY_FILE : path},title=Bot::The Bot can't beat ${path}`);
  if (failed.length > 0) process.exitCode = 1;

  if (values.known === undefined && !values.record) return;
  // Runs of Levels as they no longer are can't be of use again, and a Level that failed should be seen to fail again.
  const passed = new Set(results.filter(passes).map(({ path }) => path));
  const kept = all.flatMap((each) => ('file' in each && passed.has(each.path) ? [[each.name, each.runs ?? played[each.name]!] as const] : []));
  if (values.known !== undefined) writeFileSync(pathOf(values.known), JSON.stringify(Object.fromEntries(kept)));
  if (values.record) writeFileSync(RECORD, writeRuns(Object.fromEntries(kept)));
}

/** Nobody has to trust that the recorded runs were really played: each time, a few of them are. */
async function audit(count: number): Promise<void> {
  const levels = all.flatMap((each) => ('file' in each && findRuns(recorded, each.name, each.file) ? [each] : []));
  const picked = levels
    .map((level) => ({ level, order: Math.random() }))
    .toSorted((a, b) => a.order - b.order)
    .slice(0, count)
    .map(({ level }) => level);
  const played = await play(picked);
  const wrong = picked.filter(({ name }) => !isDeepStrictEqual(played[name], recorded[name]));
  console.log(`${picked.length - wrong.length} of ${picked.length} Levels went as recorded: ${picked.map(({ path }) => path).join(', ')}`);
  for (const { path } of wrong) console.error(`${process.env['GITHUB_ACTIONS'] ? '::error title=Bot::' : ''}${path} doesn't go as bot-runs.json says. Play it again with pnpm bot:check --record`);
  if (wrong.length > 0) process.exitCode = 1;
}

if (values.audit !== undefined) {
  if (!/^[1-9]\d*$/.test(values.audit)) throw new Error('Give --audit a number of Levels');
  await audit(Number(values.audit));
} else if (values.plan) {
  const jobs = countJobs(toPlay.reduce((sum, { level }) => sum + workOf(level), 0));
  console.log(`${toPlay.length} of ${all.length} Levels to play, shared between ${jobs} ${jobs === 1 ? 'job' : 'jobs'}`);
  const output = process.env['GITHUB_OUTPUT'];
  if (output) appendFileSync(output, `shares=${JSON.stringify(Array.from({ length: jobs }, (_, index) => `${index + 1}/${jobs}`))}\n`);
} else if (values.share !== undefined) {
  const [, share, of] = /^([1-9]\d*)\/([1-9]\d*)$/.exec(values.share) ?? [];
  if (!share || Number(share) > Number(of) || values.write === undefined) throw new Error('Write --share as 2/5, and give --write a file');
  writeFileSync(pathOf(values.write), JSON.stringify(await play(shareOut(toPlay, Number(of), ({ level }) => workOf(level))[Number(share) - 1]!)));
} else {
  report(values.played ? Object.assign({}, ...values.played.map((path) => readRuns(pathOf(path)))) : await play(toPlay));
}
