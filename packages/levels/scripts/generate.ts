import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { BOT_RUNS } from '@noshwick/simulation';
import { readLevel, readModelShapes } from '../src/files.ts';
import { formatLevel } from '../src/format.ts';
import { CAMPAIGN, generateLevel, type Source } from '../src/generator/generate.ts';
import { RECIPES } from '../src/generator/recipes.ts';
import { formatRecord, hashOf, stateOf, type Origin } from '../src/generator/record.ts';
import { areTooAlike, comparePairs, type Pair } from '../src/generator/similar.ts';
import { playRuns } from '../src/play.ts';
import { median } from '../src/report.ts';

// Makes Levels for some Worlds and Courses. The guide to Levels, README.md beside this folder, says how to use it.
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    courses: { type: 'string', default: '3,4,6,7,9' },
    seed: { type: 'string' },
    pattern: { type: 'string' },
    out: { type: 'string' },
    force: { type: 'boolean', default: false },
    verbose: { type: 'boolean', default: false },
  },
});

const DESIGNED = [1, 2, 5, 8, 10];
/** How many times to look for Levels that are too much alike, and to give one of each two another seed. */
const MOST_ROUNDS = 12;
/** Processors that one Level keeps busy, on average. The Bot's five runs start together, but seldom end together. */
const BUSY = 3;
const WORLDS = fileURLToPath(new URL('../worlds/', import.meta.url));
const RECORD = fileURLToPath(new URL('../generated.json', import.meta.url));
// pnpm runs this in its package, but a path is meant from where the person is.
const out = values.out === undefined ? null : resolve(process.env['INIT_CWD'] ?? '.', values.out);

const slugOf = (world: string) => world.replaceAll(' ', '-');
/** The Course of a Level such as "city/3". */
const numberOf = (name: string) => Number(name.split('/')[1]);
const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};

/** Reads "3,4,6-9" as every number that it names. */
function readCourses(text: string): number[] {
  return text.split(',').flatMap((part) => {
    const [, from, to] = /^(\d+)(?:-(\d+))?$/.exec(part.trim()) ?? fail(`"${part}" isn't a Course. Write them as 3,4,6-9`);
    return Array.from({ length: Number(to ?? from) - Number(from) + 1 }, (_, index) => Number(from) + index);
  });
}

const names = positionals.map((name) => slugOf(name.toLowerCase()));
const unknown = names.find((name) => !RECIPES.some(({ world }) => slugOf(world) === name));
if (unknown !== undefined) fail(`"${unknown}" has no patterns. These Worlds have: ${RECIPES.map(({ world }) => slugOf(world)).join(', ')}`);
const seedAsked = values.seed === undefined ? undefined : Number(values.seed);
if (seedAsked !== undefined && !(Number.isInteger(seedAsked) && seedAsked >= 0)) fail('The seed must be a whole number');

const record: { [level: string]: Origin } = existsSync(RECORD) ? (JSON.parse(readFileSync(RECORD, 'utf8')) as { [level: string]: Origin }) : {};
const shapes = readModelShapes();
const sources = RECIPES.filter(({ world }) => names.length === 0 || names.includes(slugOf(world))).map((recipe): Source => ({
  recipe,
  designed: new Map(DESIGNED.map((number) => [number, readLevel(join(WORLDS, slugOf(recipe.world), `${number}.json`)).file])),
  shapes,
}));

const courses = readCourses(values.courses);
interface Job {
  readonly source: Source;
  readonly course: number;
  readonly name: string;
}

const jobs = sources.flatMap((source) => courses.map((course): Job => ({ source, course, name: `${slugOf(source.recipe.world)}/${course}` })));
let failures = 0;

async function make({ source, course, name }: Job, seedNow = seedAsked): Promise<void> {
  const file = out ? join(out, `${name.replace('/', '-')}${values.pattern === undefined ? '' : `-${slugOf(values.pattern)}`}.json`) : join(WORLDS, `${name}.json`);
  const origin = record[name];
  if (!out) {
    const state = DESIGNED.includes(course) ? 'designed' : stateOf(existsSync(file) ? readFileSync(file, 'utf8') : null, origin);
    if (DESIGNED.includes(course) || ((state === 'designed' || state === 'edited') && !values.force)) {
      const why = state === 'edited' ? 'somebody has edited it since it was generated' : 'it was designed by hand';
      console.log(`${name}: left alone, because ${why}.${DESIGNED.includes(course) ? '' : ' Use --force to replace it.'}`);
      return;
    }
  }
  const seed = seedNow ?? origin?.seed ?? CAMPAIGN;
  // A Level that is made again keeps the pattern that somebody chose for it.
  const pattern = values.pattern ?? (seedAsked === undefined && !out ? origin?.pattern : undefined);
  try {
    const made = await generateLevel(source, { course, seed, pattern }, (level, seeds) => playRuns(seeds.map((each) => ({ level, seed: each })), BOT_RUNS), (attempt, about) => {
      if (values.verbose) console.log(`  ${name} attempt ${attempt}: ${about}`);
    });
    const text = formatLevel(made.file);
    if (out) mkdirSync(out, { recursive: true });
    writeFileSync(file, text);
    if (!out) {
      record[name] = { pattern: made.pattern, seed, hash: hashOf(text) };
      // Kept up to date, because a whole block of Courses takes long enough to be interrupted.
      writeFileSync(RECORD, formatRecord(record));
    }
    const left = median(made.runs.map(({ timeLeft }) => timeLeft / made.level.timeLimit));
    console.log(`${name}: ${made.pattern}, ${made.file.layout.width} × ${made.file.layout.depth} m, ${made.file.layout.placements.length} objects, the Bot has ${Math.round(left * 100)}% of the time left`);
  } catch (error) {
    failures += 1;
    console.error(`${name}: ${(error as Error).message}`);
  }
}

async function makeAll(waiting: (() => Promise<void>)[]): Promise<void> {
  await Promise.all(
    Array.from({ length: Math.max(1, Math.floor(availableParallelism() / BUSY)) }, async () => {
      for (let next = waiting.shift(); next; next = waiting.shift()) await next();
    }),
  );
}

/** Every two Levels of the Worlds asked for that are too much alike. */
function findAlike(): Pair[] {
  return sources.flatMap(({ recipe }) => {
    const slug = slugOf(recipe.world);
    const all = [...DESIGNED.map((number) => `${slug}/${number}`), ...Object.keys(record).filter((name) => name.startsWith(`${slug}/`))];
    return comparePairs(new Map(all.map((name) => [name, readLevel(join(WORLDS, `${name}.json`)).file]))).filter(areTooAlike);
  });
}

await makeAll(jobs.map((job) => () => make(job)));

if (!out) {
  const own = new Map(jobs.map((job) => [job.name, job]));
  const isOwn = (name: string) => own.has(name) && !DESIGNED.includes(numberOf(name));
  let alike = findAlike();
  // Unless a seed was asked for, the later of the two gets another, until nothing seems to come twice.
  for (let round = seedAsked === undefined ? 0 : MOST_ROUNDS; round < MOST_ROUNDS; round += 1) {
    const again = new Set(alike.flatMap((pair) => pair.names.filter(isOwn).toSorted((a, b) => numberOf(b) - numberOf(a)).slice(0, 1)));
    if (again.size === 0) break;
    console.log(`Too much like another, so they get another seed: ${[...again].join(', ')}`);
    await makeAll([...again].map((name) => () => make(own.get(name)!, record[name]!.seed + 1)));
    alike = findAlike();
  }
  for (const { names: [a, b], layout, kinds, both } of alike) {
    console.log(`${a} and ${b} are too much alike: ${Math.round(both * 100)}% (layout ${Math.round(layout * 100)}%, kinds ${Math.round(kinds * 100)}%). Try another --seed or --pattern for one of them.`);
  }
  if (alike.length === 0) console.log('No two Levels of a World are too much alike.');
}
if (failures > 0) process.exitCode = 1;
