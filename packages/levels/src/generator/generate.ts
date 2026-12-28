import {
  createRandom,
  findHidden,
  LEVEL_VERSION,
  massOf,
  measureTiers,
  provesLevel,
  botSeeds,
  type BotRun,
  type LevelDraft,
  type LevelFile,
  type LevelSpec,
  type ObjectSpec,
} from '@noshwick/simulation';
import { checkLevel, type ModelShapes } from '../check.ts';
import { median } from '../report.ts';
import { planCourse, MOST_OBJECTS, type Step } from './curve.ts';
import { chooseTargets, fill, layBombs, leavePowerUps, putUpWalls, stockYards } from './finish.ts';
import { Plan, type Extra, type KindShape } from './plan.ts';
import type { Pattern, Recipe } from './recipe.ts';

/** A World as far as the generator needs it: its recipe, its designed Levels by number and the shape of every model. */
export interface Source {
  readonly recipe: Recipe;
  readonly designed: ReadonlyMap<number, LevelFile>;
  readonly shapes: ModelShapes;
}

/** Plays a Level with some seeds. */
export type Play = (level: LevelSpec, seeds: readonly number[]) => Promise<readonly BotRun[]>;

export interface Wish {
  readonly course: number;
  readonly seed: number;
  /** The name of a pattern to use, instead of the one whose turn it is. */
  readonly pattern?: string | undefined;
}

export interface Generated {
  readonly file: LevelDraft;
  readonly level: LevelSpec;
  readonly pattern: string;
  readonly runs: readonly BotRun[];
}

/**
 * The seed of the campaign. After the first ten Courses it alone decides what each adds and which pattern it has, so
 * that a Level with a seed of its own changes neither for the Courses after it.
 */
export const CAMPAIGN = 216;

/** Layouts to try before giving up, and how many times each may change what its Tiers need. */
const MOST_ATTEMPTS = 60;
const MOST_TUNES = 5;
/** Added to a Level's seed for the second five runs that prove it. */
const OTHER_SEEDS = 1000;
/** Of all ten runs, how many must count. It is stricter than the check, which a Level could pass by luck. */
const NEEDED_OF_TEN = 9;
/** How far the Bot's time left may be from what the Course asks for, as a share of the time limit. */
const NEAR = 0.04;
/** The least that the Bot may have left at the median, above what it needs in every run that counts. */
const LEAST_LEFT = 0.17;
/** Share of the mass within reach that each Tier needs, by how many Tiers there are, before the Bot has tried it. */
const NEEDED: Readonly<Record<number, readonly number[]>> = {
  3: [0.19, 0.36],
  4: [0.17, 0.32, 0.48],
  5: [0.15, 0.27, 0.42, 0.52],
  6: [0.12, 0.22, 0.34, 0.46, 0.54],
};
/** The most that any Tier may need, so that nothing has to be hunted down. */
const MOST_NEEDED = 0.82;

/** Numbers mixed into one that looks unlike any of them. */
function mix(...numbers: readonly number[]): number {
  return Math.floor(numbers.reduce((state, number) => createRandom((Math.floor(state * 4_294_967_296) ^ Math.imul(number + 1, 0x9e3779b1)) >>> 0)(), 0.5) * 4_294_967_296);
}

/** A number that stands for a name. */
const numberOf = (text: string) => [...text].reduce((sum, letter) => Math.imul(sum, 31) + letter.codePointAt(0)!, 7) >>> 0;

/** Every kind in a World's designed Levels. Nothing else is ever used, so a generated Level adds no model to the download. */
export function kindsOf(designed: Source['designed']): ReadonlyMap<string, KindShape> {
  return new Map([...designed.values()].flatMap(({ objects }) => Object.entries(objects)));
}

/** What a Course adds in a World, besides its own Mechanic. Level 1 is where a World begins and Endless plays Level 2, so they add nothing. */
export function extrasOf(recipe: Recipe, course: number, seed: number): ReadonlySet<Extra> {
  if (course <= 10) return new Set(recipe.extras[course] ?? []);
  // Each block of ten begins with something easy.
  if (isEasy(course)) return new Set();
  const known = new Set<Extra>(Object.values(recipe.extras).flat());
  for (let before = 11; before < course; before += 1) for (const extra of isEasy(before) ? [] : chooseLater(recipe, before, seed, known)) known.add(extra);
  return new Set(chooseLater(recipe, course, seed, known));
}

const isEasy = (course: number) => course % 10 === 1 || course % 10 === 2;

/** Chooses from what a World can add after its first ten Courses. What it hasn't had yet comes by itself, and early in a block of ten. */
function chooseLater({ later }: Recipe, course: number, seed: number, known: ReadonlySet<Extra>): readonly Extra[] {
  const isEarly = course % 10 >= 3 && course % 10 <= 5;
  const suits = later.filter((extras) => extras.every((extra) => known.has(extra)) || (isEarly && extras.length === 1));
  return suits[mix(seed, course, 1) % suits.length]!;
}

/** Courses that pass before a pattern may come back, if a World has enough of them. */
const APART = 5;

/** The pattern whose turn it is. In the first ten Courses each is used once, in an order that the seed decides. */
export function patternOf(recipe: Recipe, course: number, seed: number): Pattern {
  const first = recipe.patterns.filter(({ from }) => from === undefined);
  const early = [3, 4, 6, 7, 9].indexOf(course);
  if (course <= 10) {
    // Only five of the first ten Courses are generated, and the others are designed.
    const turn = early < 0 ? course : early;
    const random = createRandom(mix(seed, numberOf(recipe.world), Math.floor(turn / first.length)));
    const order = [...first.keys()].map((index) => [index, random()] as const).toSorted((a, b) => a[1] - b[1]);
    return first[order[turn % first.length]![0]]!;
  }

  // After that a new pattern comes as soon as its World has it, and then one of those that have been away the longest.
  const last = new Map<Pattern, number>();
  let chosen = first[0]!;
  for (let now = 11; now <= course; now += 1) {
    const extras = extrasOf(recipe, now, seed);
    const known = recipe.patterns.filter(({ from = 1, without = [] }) => from <= now && !without.some((extra) => extras.has(extra))).toSorted((a, b) => (last.get(a) ?? 0) - (last.get(b) ?? 0));
    const fresh = known.find((pattern) => pattern.from !== undefined && !last.has(pattern));
    const rested = known.slice(0, Math.max(1, known.length - APART));
    chosen = fresh ?? rested[mix(seed, numberOf(recipe.world), now) % rested.length]!;
    last.set(chosen, now);
  }
  return chosen;
}

/** The objects of a Level that isn't checked yet. */
function toObjects({ objects, layout }: LevelDraft): ObjectSpec[] {
  return layout.placements.map(({ kind, x, z, raised, onItsSide, turn }) => ({
    kind,
    shape: objects[kind]!.shape,
    size: objects[kind]!.size,
    x,
    z,
    ...(raised === undefined ? {} : { raised }),
    ...(onItsSide === undefined ? {} : { onItsSide }),
    ...(turn === undefined ? {} : { turn }),
  }));
}

/** The mass that each Tier needs, as a share of what is within reach by then. A larger `scale` makes the Level harder. */
export function weighTiers(file: LevelDraft, tiers: number, scale: number): number[] {
  const objects = toObjects(file);
  const mechanics = file.mechanics ?? [];
  // Hidden things count only once their furniture fits, and only that part of the settings matters here.
  const hidden = findHidden(objects, mechanics as LevelSpec['mechanics']);
  const available = measureTiers(objects, Array.from({ length: tiers - 1 }, () => 1), hidden).map((tier) => tier.available);
  let before = 0;
  return available.map((mass, index) => {
    const share = Math.min(MOST_NEEDED, NEEDED[tiers]![index]! * scale);
    // Every Tier needs something of its own, even where little of its size stands about.
    const needed = Math.min(mass * MOST_NEEDED, Math.max(mass * share, before * 1.35 + 2));
    const own = Math.max(1, Math.round(needed - before));
    before += own;
    return own;
  });
}

/** Lays out a Level, without knowing yet whether it can be played. Returns nothing if the pattern has no room for what the Course asks. */
export function layOut({ recipe, designed, shapes }: Source, step: Step, extras: ReadonlySet<Extra>, pattern: Pattern, seed: number): LevelDraft | null {
  const kinds = kindsOf(designed);
  const plan = new Plan(step, kinds, shapes, extras, createRandom(seed));
  let hasRoom = true;
  pattern.build(plan, () => {
    hasRoom = putUpWalls(plan, recipe);
    if (hasRoom) stockYards(plan, recipe);
  });
  if (!hasRoom || (step.isFinale && plan.count(recipe.landmark) !== 1)) return null;
  fill(plan, recipe);
  recipe.finish?.(plan);
  layBombs(plan);
  const powerUps = leavePowerUps(plan);
  recipe.dress(plan);
  const targets = chooseTargets(plan, recipe);
  if (targets.length === 0 || plan.placements.length > MOST_OBJECTS) return null;

  if ((extras.has('sorting') || plan.order.length > 0) && targets.length < 2) return null;
  const heavy = extras.has('weight') ? plan.shuffle((recipe.heavy ?? []).filter((kind) => plan.count(kind) >= 2)).slice(0, 2) : [];
  if (extras.has('weight') && heavy.length === 0) return null;
  for (const kind of heavy) plan.obstacles.push({ type: 'heavy', kind, speed: 0.65, seconds: 4 });
  const specialRules: LevelDraft['specialRules'] = [
    ...(extras.has('sorting') || plan.order.length > 0 ? [{ type: 'sorting' as const }] : []),
    ...(extras.has('weight') ? [{ type: 'weight' as const, limit: step.course < 10 ? 2 : 3 }] : []),
  ];

  const used = [...new Set(plan.placements.map(({ kind }) => kind))].toSorted((a, b) => massOf(plan.specOf(a)) - massOf(plan.specOf(b)));
  const file: LevelDraft = {
    version: LEVEL_VERSION,
    world: recipe.world,
    seed,
    timeLimit: step.timeLimit,
    tierMass: [],
    objects: Object.fromEntries(used.map((kind) => [kind, { ...kinds.get(kind)! }])),
    targets,
    layout: {
      width: step.width,
      depth: step.depth,
      placements: plan.placements.toSorted((a, b) => used.indexOf(a.kind) - used.indexOf(b.kind)),
      ground: { surface: plan.surface, areas: plan.areas, paths: plan.paths },
      scenery: plan.scenery,
    },
    mechanics: plan.mechanics,
    ...(plan.obstacles.length > 0 ? { obstacles: plan.obstacles } : {}),
    ...(powerUps.length > 0 ? { powerUps } : {}),
    ...(specialRules.length > 0 ? { specialRules } : {}),
  };
  return { ...file, tierMass: weighTiers(file, step.tiers, 1) };
}

export interface Report {
  (attempt: number, about: string): void;
}

/**
 * Makes the Level of a World for a Course and a seed. The same three always give the same Level, on any machine:
 * every choice comes from the seed, and the Bot counts steps instead of reading a clock.
 *
 * It lays out one attempt after another until one passes every check and the Bot has about as much time left as the
 * Course asks for. Between plays it changes how much mass the Tiers need, which makes a layout harder or easier.
 */
export async function generateLevel(source: Source, { course, seed, pattern: name }: Wish, play: Play, report: Report = () => {}): Promise<Generated> {
  const { recipe, designed, shapes } = source;
  const measures = new Map([...designed].map(([number, { timeLimit, layout }]) => [number, { timeLimit, width: layout.width, depth: layout.depth }]));
  const step = planCourse(course, measures);
  const order = course > 10 ? CAMPAIGN : seed;
  const extras = extrasOf(recipe, course, order);
  const pattern = name === undefined ? patternOf(recipe, course, order) : recipe.patterns.find((each) => each.name === name);
  if (!pattern) throw new RangeError(`The ${recipe.world} has no pattern called "${name}". It has ${recipe.patterns.map((each) => each.name).join(', ')}`);
  const goal = Math.max(LEAST_LEFT + NEAR, step.timeLeft + (recipe.easeOf?.[course] ?? recipe.ease));

  for (let attempt = 0; attempt < MOST_ATTEMPTS; attempt += 1) {
    const own = mix(seed, numberOf(recipe.world), course, attempt);
    const file = layOut(source, step, extras, pattern, own);
    if (!file) {
      report(attempt, 'there was no room for everything');
      continue;
    }
    const checked = checkLevel(file, shapes);
    if (!checked.level || checked.problems.length > 0) {
      report(attempt, checked.problems.map(({ path, message }) => `${path.join('.')} ${message}`).slice(0, 2).join('; '));
      continue;
    }
    // What was too easy and what was too hard so far, to look between them.
    let [low, high] = [0.3, 2.2];
    let scale = 1;
    let last = '';
    for (let tune = 0; tune < MOST_TUNES; tune += 1) {
      const tuned = { ...file, tierMass: weighTiers(file, step.tiers, scale) };
      const again = checkLevel(tuned, shapes);
      if (!again.level || again.problems.length > 0) {
        last = again.problems[0]?.message ?? '';
        high = scale;
        scale = (low + high) / 2;
        continue;
      }
      const runs = await play(again.level, botSeeds(own));
      const left = median(runs.map(({ timeLeft }) => timeLeft / step.timeLimit));
      last = `the Bot had ${Math.round(left * 100)}% left and should have about ${Math.round(goal * 100)}%`;
      if (Math.abs(left - goal) <= NEAR && provesLevel(runs)) {
        // Players never meet the Bot's seeds, so it has to work with others too.
        const more = await play(again.level, botSeeds(own + OTHER_SEEDS));
        if ([...runs, ...more].filter(({ counts }) => counts).length >= NEEDED_OF_TEN) return { file: tuned, level: again.level, pattern: pattern.name, runs };
        last = 'the Bot failed too often with other seeds';
        break;
      }
      if (left > goal) low = scale;
      else high = scale;
      if (high - low < 0.03) break;
      scale = (low + high) / 2;
    }
    report(attempt, last);
  }
  throw new Error(`No layout of "${pattern.name}" worked for ${recipe.world} ${course} with seed ${seed}, in ${MOST_ATTEMPTS} attempts`);
}
