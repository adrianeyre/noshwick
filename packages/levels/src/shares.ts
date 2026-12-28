import { createHash } from 'node:crypto';
import { BOT_RUNS, botSeeds, type BotRun, type LevelFile, type LevelSpec } from '@noshwick/simulation';

/** Runs that the Bot has already played, by a name that changes with whatever could change how they go. */
export type Known = Readonly<{ [name: string]: readonly BotRun[] }>;

/** Names how the Bot gets on with a Level: `rules` stands for the simulation, the Mechanics and the check. */
export function nameRuns(rules: string, file: LevelFile): string {
  return createHash('sha256').update(rules).update(JSON.stringify(file)).digest('hex').slice(0, 32);
}

/** The runs that are known under a name, or nothing unless all of them are there with the right seeds. */
export function findRuns(known: Known, name: string, file: LevelFile): readonly BotRun[] | undefined {
  const runs = known[name];
  return runs?.length === BOT_RUNS && botSeeds(file.seed).every((seed, index) => runs[index]!.seed === seed) ? runs : undefined;
}

/** Runs as a file with a line for each Level, in an order that doesn't depend on when they were played, so that changes to it are easy to merge. */
export function writeRuns(runs: Known): string {
  const lines = Object.entries(runs)
    .toSorted(([a], [b]) => (a < b ? -1 : 1))
    .map(([name, own]) => `${JSON.stringify(name)}:${JSON.stringify(own)}`);
  return lines.length > 0 ? `{\n${lines.join(',\n')}\n}\n` : '{}\n';
}

/** About how long a Level takes the Bot, in a unit of its own: it moves every object at each step until the time is up. */
export const workOf = ({ timeLimit, objects }: Pick<LevelSpec, 'timeLimit' | 'objects'>) => timeLimit * objects.length;

/**
 * The work that one job does in about eight minutes on four processors, and the most jobs that share it. That leaves
 * some of the 20 jobs that GitHub runs at once for the other checks.
 */
const WORK_PER_JOB = 1_000_000;
export const MOST_JOBS = 16;

/** How many jobs should share some work. There is always one, so that the report has something to wait for. */
export function countJobs(work: number): number {
  return Math.min(MOST_JOBS, Math.max(1, Math.ceil(work / WORK_PER_JOB)));
}

/** Shares things out so that each part has about as much work: the most work first, each to the part that has the least so far. */
export function shareOut<Item>(items: readonly Item[], parts: number, work: (item: Item) => number): Item[][] {
  const shares = Array.from({ length: parts }, () => ({ total: 0, items: [] as Item[] }));
  for (const item of items.toSorted((a, b) => work(b) - work(a))) {
    const least = shares.reduce((best, share) => (share.total < best.total ? share : best));
    least.items.push(item);
    least.total += work(item);
  }
  return shares.map((share) => share.items);
}
