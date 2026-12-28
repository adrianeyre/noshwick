import { appendFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import limits from '../first-load.json' with { type: 'json' };
import { findProblem, measureFirstLoad, reportFirstLoad } from '../first-load.ts';

// Checks the built app, and compares it with an earlier build if it is given the folder of one.
const folder = fileURLToPath(new URL('../dist', import.meta.url));
const earlier = process.argv[2] && resolve(process.env['INIT_CWD'] ?? '.', process.argv[2]);

if (existsSync(folder)) {
  const now = measureFirstLoad(folder);
  const before = earlier && existsSync(earlier) ? measureFirstLoad(earlier) : undefined;
  if (earlier && !before) console.warn(`There is no build in ${earlier} to compare with.`);
  const report = reportFirstLoad(now, before, limits.megabytes);
  console.log(report);
  // GitHub shows this file on the run's summary page, and lines that start with :: as annotations there.
  const summary = process.env['GITHUB_STEP_SUMMARY'];
  if (summary) appendFileSync(summary, `${report}\n`);
  const problem = findProblem(now, limits.megabytes);
  if (problem) {
    console.error(process.env['GITHUB_ACTIONS'] ? `::error title=First load::${problem}` : problem);
    process.exitCode = 1;
  }
} else {
  console.error('Build the app first, with pnpm build.');
  process.exitCode = 1;
}
