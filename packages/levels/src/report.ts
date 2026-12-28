import { BOT_RUNS, LevelError, provesLevel, RUNS_NEEDED, TIME_NEEDED, type BotRun, type LevelProblem, type LevelSpec } from '@noshwick/simulation';

/** How the Bot got on with one Level. */
export interface LevelResult {
  /** The Level file, from the top of the repository, or the name of a variation such as "daily/city-5-bench". */
  readonly path: string;
  /** Missing if the Level has problems that stop it being played. */
  readonly level?: Pick<LevelSpec, 'timeLimit' | 'tierMass'>;
  readonly problems: readonly LevelProblem[];
  readonly runs: readonly BotRun[];
}

/** With at least this share of the time left, a Level hardly tests the player. */
export const TOO_EASY = 0.75;
/** With less than this, the Bot barely gets a second Star. A Level that fails counts too. */
export const NEARLY_IMPOSSIBLE = 0.2;

/** A Level whose time left differs by more than this from the one before it is a sudden jump. It is a share of the time limit. */
export const JUMP = 0.2;

export function passes({ problems, runs }: LevelResult): boolean {
  return problems.length === 0 && provesLevel(runs);
}

export function median(values: readonly number[]): number {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = sorted.length / 2;
  return (sorted[Math.ceil(middle) - 1]! + sorted[Math.floor(middle)]!) / 2;
}

/** Rounded down, so that a run just short of a threshold never seems to have reached it. */
const percent = (share: number) => `${Math.floor(share * 100 + 1e-9)}%`;
const nameOf = (path: string) => path.split('/').slice(-2).join('/').replace(/\.json$/, '');
const row = (cells: readonly (string | number)[]) => `| ${cells.join(' | ')} |`;
const table = (headings: readonly string[], rows: readonly string[]) => [row(headings), row(headings.map(() => '---')), ...rows];

function noteOn(result: LevelResult, timeLeft: number): string {
  if (!passes(result) || timeLeft < NEARLY_IMPOSSIBLE) return '🔴 **Nearly impossible**';
  return timeLeft >= TOO_EASY ? '🔵 **Too easy**' : '';
}

function difficultyRow(result: LevelResult): string {
  const { path, level, runs } = result;
  if (!level || runs.length === 0) return row([nameOf(path), '-', '-', '-', '-', 'Could not be played']);
  const timeLeft = median(runs.map((run) => run.timeLeft / level.timeLimit));
  const cleared = runs.filter((run) => run.result === 'cleared').length;
  const tier = median(runs.map((run) => run.tier));
  return row([
    nameOf(path),
    percent(timeLeft),
    median(runs.map(({ stars }) => stars)),
    `${cleared} of ${runs.length}`,
    `${tier} of ${level.tierMass.length + 1}`,
    noteOn(result, timeLeft),
  ]);
}

function describeRun({ result, counts }: BotRun): string {
  if (result === 'failed') return '❌ Ran out of time';
  return counts ? '✅ Cleared' : '❌ Cleared with too little time left';
}

function describeFailure({ path, problems, runs }: LevelResult): string[] {
  if (problems.length > 0) return [`- \`${path}\` could not be played:`, ...new LevelError(problems).message.split('\n').map((problem) => `  - ${problem}`)];
  const failed = runs.filter(({ counts }) => !counts);
  return [
    `- \`${path}\`: ${runs.length - failed.length} of ${runs.length} runs count. Repeat the others with:`,
    ...failed.map(({ seed }) => `  - \`pnpm bot ${path} --seed ${seed}\``),
  ];
}

interface Placed {
  readonly path: string;
  readonly world: string;
  readonly course: number;
  readonly timeLeft: number;
}

/** The Levels that belong to a World and were played, each with its Course and the Bot's median share of time left. */
function placeLevels(results: readonly LevelResult[]): Placed[] {
  return results.flatMap(({ path, level, runs }) => {
    const [, world, number] = /(?:^|\/)worlds\/([^/]+)\/(\d+)\.json$/.exec(path) ?? [];
    return world === undefined || !level || runs.length === 0 ? [] : [{ path, world, course: Number(number), timeLeft: median(runs.map((run) => run.timeLeft / level.timeLimit)) }];
  });
}

const isFinale = (course: number) => course % 10 === 0;

/** Levels that are much harder or easier than the one before them in their World. The step out of a Finale is meant to be easier. */
function findJumps(levels: readonly Placed[]): string[][] {
  return levels.flatMap((level) => {
    const before = levels.filter(({ world, course }) => world === level.world && course < level.course).reduce<Placed | null>((last, each) => (last && last.course > each.course ? last : each), null);
    // Rounded, because a jump of exactly the limit must not depend on the last digit of a sum.
    const change = before ? Math.round((level.timeLeft - before.timeLeft) * 1000) / 1000 : 0;
    if (!before || Math.abs(change) <= JUMP || (change > 0 && isFinale(before.course))) return [];
    return [[nameOf(level.path), nameOf(before.path), percent(before.timeLeft), percent(level.timeLeft), change < 0 ? '📈 Harder' : '📉 Easier']];
  });
}

/** One line for each Course, which is the order of play: everybody meets Level 3 of a World before Level 4 of it. */
function describeCourses(levels: readonly Placed[]): string[][] {
  const courses = [...new Set(levels.map(({ course }) => course))].toSorted((a, b) => a - b);
  let before: number | undefined;
  return courses.map((course) => {
    const inIt = levels.filter((level) => level.course === course);
    const middle = median(inIt.map(({ timeLeft }) => timeLeft));
    const change = before === undefined ? 0 : Math.round((middle - before) * 100);
    before = middle;
    const outside = inIt.filter(({ timeLeft }) => Math.abs(timeLeft - middle) > JUMP).map(({ world, timeLeft }) => `${world} ${percent(timeLeft)}`);
    return [`${course}${isFinale(course) ? ' (Finales)' : ''}`, `${inIt.length}`, percent(middle), change > 0 ? `+${change}` : `${change}`, outside.join(', ')];
  });
}

/** Writes the report on every Level that the Bot played, in the order given, as Markdown. */
export function writeReport(results: readonly LevelResult[], total: number, played = results.length): string {
  const failed = results.filter((result) => !passes(result));
  const lines = ['# Bot report', ''];
  if (results.length === 0) return [...lines, 'Nothing that affects a Level has changed, so the Bot had nothing to play.', ''].join('\n');

  lines.push(
    failed.length === 0 ? `✅ ${results.length} of ${results.length} Levels passed.` : `❌ ${failed.length} of ${results.length} Levels failed.`,
    '',
    `A Level passes if at least ${RUNS_NEEDED} of ${BOT_RUNS} runs clear it with ${percent(TIME_NEEDED)} or more of the time left.`,
  );
  if (results.length < total) lines.push(`This is about the Levels that have changed, and those already proven as they are: ${results.length} of ${total}.`);
  if (played < results.length) lines.push(`The Bot played ${played} of them now. The others were beaten before, and nothing that affects them has changed since.`);
  if (failed.length > 0) lines.push('', '## Failed', '', ...failed.flatMap(describeFailure));
  const placed = placeLevels(results);
  const jumps = findJumps(placed);
  if (placed.length > 0) {
    lines.push(
      '',
      '## Sudden jumps',
      '',
      `Levels whose time left is more than ${percent(JUMP)} of the time limit away from that of the Level before them in their World.`,
      '',
      ...(jumps.length > 0 ? table(['Level', 'After', 'Time left before', 'Time left', 'Jump'], jumps.map(row)) : ['There are none.']),
      '',
      '## By Course',
      '',
      `In the order of play. A Course is the Level with the same number in every World, and its time left is their median. A World is out of line if it is more than ${percent(JUMP)} away from that.`,
      '',
      ...table(['Course', 'Levels', 'Time left', 'Change', 'Out of line'], describeCourses(placed).map(row)),
    );
  }
  lines.push(
    '',
    '## Difficulty',
    '',
    'By World, in the order of the Map, with the examples and then the variations for the Daily Challenge last. Time left, Stars and the final Tier are medians of all runs, and a run that fails has no time left.',
    '',
    '**This does not measure fun.** It only shows how hard each Level is for the Bot, so people must still playtest it.',
    '',
    ...table(['Level', 'Time left', 'Stars', 'Clears', 'Final Tier', 'Note'], results.map(difficultyRow)),
    '',
    `**Too easy** means ${percent(TOO_EASY)} or more of the time left. **Nearly impossible** means less than ${percent(NEARLY_IMPOSSIBLE)}, or that the Level failed.`,
    '',
    '## Every run',
    '',
    ...table(
      ['Level', 'Seed', 'Result', 'Time left', 'Stars'],
      results.flatMap(({ path, level, runs }) =>
        runs.map((run) => row([nameOf(path), run.seed, describeRun(run), `${run.timeLeft.toFixed(1)} s (${percent(run.timeLeft / level!.timeLimit)})`, run.stars])),
      ),
    ),
    '',
  );
  return lines.join('\n');
}
