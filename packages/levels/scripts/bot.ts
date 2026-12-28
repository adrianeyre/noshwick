import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { BOT_RUNS, LevelError, loadPhysics, proveLevel, runBot, RUNS_NEEDED, TIME_NEEDED, type BotRun } from '@noshwick/simulation';
import { findVariation, readChallenge, readLevel } from '../src/files.ts';

const USAGE = `Usage: pnpm bot <Level file or name of a Daily Challenge> [--seed <number>]

Plays a Level with ${BOT_RUNS} seeds, starting from the Level's own. It passes if at least ${RUNS_NEEDED} runs
clear it with ${TIME_NEEDED * 100}% or more of the time left. With --seed, repeats just that run.`;

function describeRun({ seed, result, timeLeft, stars, counts }: BotRun, timeLimit: number): string {
  const time = `${timeLeft.toFixed(1)} s left (${Math.floor((timeLeft / timeLimit) * 100)}%)`;
  const outcome = result === 'failed' ? 'ran out of time' : `${time}, ${stars} ${stars === 1 ? 'Star' : 'Stars'}`;
  return `  seed ${seed}: ${result}, ${outcome}${result === 'cleared' && !counts ? ', too little time left to count' : ''}`;
}

/** Returns whether the Level, or the one run asked for, passed. */
async function main(): Promise<boolean> {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { seed: { type: 'string' } } });
  const [path] = positionals;
  if (path === undefined || positionals.length > 1 || !/^\d+$/.test(values.seed ?? '0')) {
    console.error(USAGE);
    return false;
  }

  // pnpm runs scripts in their package, but the path is relative to where the command was typed.
  const variation = findVariation(path);
  const { file, level } = variation ? readChallenge(variation) : readLevel(resolve(process.env['INIT_CWD'] ?? '.', path));
  const physics = await loadPhysics();
  console.log(`${path} (${file.world}, ${level.timeLimit} s)`);
  if (values.seed !== undefined) {
    const run = runBot(physics, level, Number(values.seed));
    console.log(describeRun(run, level.timeLimit));
    return run.counts;
  }

  const { runs, passed } = proveLevel(physics, level, file.seed);
  for (const run of runs) console.log(describeRun(run, level.timeLimit));
  const count = runs.filter(({ counts }) => counts).length;
  console.log(`${passed ? 'Passed' : 'Failed'}: ${count} of ${runs.length} runs count, and ${RUNS_NEEDED} are needed`);
  for (const { seed, counts } of runs) if (!counts) console.log(`Repeat it with: pnpm bot ${path} --seed ${seed}`);
  return passed;
}

try {
  if (!(await main())) process.exitCode = 1;
} catch (error) {
  if (!(error instanceof LevelError)) throw error;
  console.error(`This Level has problems:\n${error.message.replaceAll(/^/gm, '  ')}`);
  process.exitCode = 1;
}
