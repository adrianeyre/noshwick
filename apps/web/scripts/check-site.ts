import { appendFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readAssets } from '@noshwick/levels/assets';
import limits from '../site.json' with { type: 'json' };
import { findSiteProblems, measureSite, reportSite } from '../site-size.ts';

// Checks that the built app can be hosted, and shows how large each World's Levels are.
const folder = fileURLToPath(new URL('../dist', import.meta.url));
const inActions = Boolean(process.env['GITHUB_ACTIONS']);

if (existsSync(folder)) {
  const sizes = measureSite(folder);
  const worlds = [...readAssets().levels.keys()].filter((path) => path.includes('/worlds/')).map((path) => path.split('/').at(-2)!);
  const report = reportSite(sizes, new Map([...Map.groupBy(worlds, (world) => world)].map(([world, own]) => [world, own.length])), limits);
  console.log(report);
  // GitHub shows this file on the run's summary page, and lines that start with :: as annotations there.
  const summary = process.env['GITHUB_STEP_SUMMARY'];
  if (summary) appendFileSync(summary, `${report}\n`);
  const problems = findSiteProblems(sizes, limits);
  for (const problem of problems) console.error(inActions ? `::error title=Site size::${problem}` : problem);
  if (problems.length > 0) process.exitCode = 1;
} else {
  console.error('Build the app first, with pnpm build.');
  process.exitCode = 1;
}
