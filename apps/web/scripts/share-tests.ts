import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { shareTests, type Timings } from '../test-shares.ts';

// Picks one machine's share of the Playwright tests of a project, so that every share takes about as long, and writes it
// to a file for --test-list. Playwright's own --shard counts tests, but some take a hundred times as long as others.
//
//   node scripts/share-tests.ts firefox 2/9 share.txt
const [project, share, file] = process.argv.slice(2);
const [, index, count] = /^([1-9]\d*)\/([1-9]\d*)$/.exec(share ?? '') ?? [];
if (!project || !file || !index || Number(index) > Number(count)) throw new Error('Give a project, a share such as 2/9 and a file');

const listed = execFileSync('pnpm', ['exec', 'playwright', 'test', '--list', '--reporter=list', `--project=${project}`], {
  cwd: fileURLToPath(new URL('..', import.meta.url)),
  encoding: 'utf8',
});
const tests = listed.split('\n').flatMap((line) => (line.includes(' › ') ? [line.trim()] : []));
const total = Number(/^Total: (\d+) tests? in/m.exec(listed)?.[1]);
if (tests.length === 0 || tests.length !== total) throw new Error(`Playwright lists ${total} tests, but ${tests.length} could be read`);

const timings = JSON.parse(readFileSync(new URL('../e2e/timings.json', import.meta.url), 'utf8')) as Timings;
const own = shareTests(tests, Number(count), timings)[Number(index) - 1]!;
writeFileSync(file, `${own.join('\n')}\n`);
console.log(`${own.length} of ${tests.length} tests`);
