import { appendFileSync } from 'node:fs';
import limits from '../limits.json' with { type: 'json' };
import { findBase, readAssets, readAssetsAt } from '../src/assets.ts';
import { type Assets, findWorldProblems, measureWorlds, reportSizes } from '../src/worlds.ts';

// Compares with the commit it is given, or with where this branch left main.
const commit = process.argv[2] || findBase();
const inActions = Boolean(process.env['GITHUB_ACTIONS']);

function readEarlier(): Assets | undefined {
  if (!commit) return undefined;
  try {
    return readAssetsAt(commit);
  } catch (error) {
    console.warn(`Could not read ${commit} to compare with: ${(error as Error).message}`);
    return undefined;
  }
}

const now = readAssets();
const report = reportSizes(now, readEarlier(), limits.world);
console.log(report);
// GitHub shows this file on the run's summary page, and lines that start with :: as annotations there.
const summary = process.env['GITHUB_STEP_SUMMARY'];
if (summary) appendFileSync(summary, `${report}\n`);

const problems = findWorldProblems(measureWorlds(now), limits.world);
for (const problem of problems) console.error(inActions ? `::error title=World size::${problem}` : problem);
if (problems.length > 0) process.exitCode = 1;
